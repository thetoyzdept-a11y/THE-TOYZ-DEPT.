import { Hono } from "hono";
import { z } from "zod";
import type { D1Database } from "@cloudflare/workers-types";
import type { Env, Variables } from "../types";
import { getCookie } from "../auth";

export const cartRouter = new Hono<{ Bindings: Env; Variables: Variables }>();

const CART_COOKIE = "toyz_cart_id";

function getCartId(c: any): string {
  const cookieHeader = c.req.header("Cookie") || null;
  const existing = getCookie(cookieHeader, CART_COOKIE);
  if (existing) return existing;
  return "cart_" + crypto.randomUUID().replace(/-/g, "").slice(0, 16);
}

// Helper to fetch full cart with item calculations
async function getFullCart(db: D1Database, cartId: string, couponCode?: string | null) {
  const itemsResult = await db
    .prepare(`
      SELECT 
        ci.id, ci.cart_id, ci.product_id, ci.variant_id, ci.quantity,
        p.name as product_name, p.slug as product_slug, p.base_price,
        COALESCE(v.name, 'Standard') as variant_name, 
        COALESCE(v.price_modifier, 0) as price_modifier,
        COALESCE(v.stock, (SELECT stock FROM product_variants WHERE product_id = p.id AND is_active = 1 LIMIT 1), 0) as stock,
        (SELECT url FROM product_images WHERE product_id = p.id AND is_primary = 1 LIMIT 1) as product_image
      FROM cart_items ci
      JOIN products p ON ci.product_id = p.id
      LEFT JOIN product_variants v ON ci.variant_id = v.id
      WHERE ci.cart_id = ?
    `)
    .bind(cartId)
    .all();

  const items = (itemsResult.results || []).map((item: any) => {
    const unitPrice = item.base_price + (item.price_modifier || 0);
    const totalPrice = unitPrice * item.quantity;
    const availableStock = Math.max(0, typeof item.stock === "number" ? item.stock : 0);
    return {
      id: item.id,
      productId: item.product_id,
      variantId: item.variant_id,
      productName: item.product_name,
      productSlug: item.product_slug,
      variantName: item.variant_name,
      productImage: item.product_image,
      unitPrice,
      quantity: item.quantity,
      totalPrice,
      availableStock,
      isOutOfStock: availableStock <= 0,
      isStockExceeded: item.quantity > availableStock,
    };
  });

  const subtotal = items.reduce((sum: number, it: any) => sum + it.totalPrice, 0);

  // Check store settings for free shipping threshold
  const freeShipSetting = await db
    .prepare("SELECT value FROM store_settings WHERE key = 'free_shipping_threshold'")
    .first<{ value: string }>();
  const stdShipSetting = await db
    .prepare("SELECT value FROM store_settings WHERE key = 'standard_shipping_rate'")
    .first<{ value: string }>();

  const freeThreshold = freeShipSetting ? parseInt(freeShipSetting.value, 10) : 99900;
  const stdRate = stdShipSetting ? parseInt(stdShipSetting.value, 10) : 9900;
  // Free shipping for test items (<= ₹5) or orders meeting threshold
  const shipping = subtotal >= freeThreshold || subtotal === 0 || subtotal <= 500 ? 0 : stdRate;

  let discount = 0;
  let appliedCoupon: any = null;
  let couponError: string | null = null;

  if (couponCode) {
    const coupon = await db
      .prepare("SELECT * FROM coupons WHERE code = ? AND is_active = 1")
      .bind(couponCode.toUpperCase())
      .first<any>();

    if (!coupon) {
      couponError = `Coupon "${couponCode.toUpperCase()}" is invalid or expired.`;
    } else if (coupon.minimum_order_amount && subtotal < coupon.minimum_order_amount) {
      const minRupees = Math.round(coupon.minimum_order_amount / 100);
      couponError = `${coupon.code} requires a minimum bag total of ₹${minRupees.toLocaleString("en-IN")}.`;
    } else {
      if (coupon.discount_type === "percentage") {
        discount = Math.round((subtotal * coupon.discount_value) / 100);
      } else {
        discount = Math.min(coupon.discount_value, subtotal);
      }
      appliedCoupon = {
        code: coupon.code,
        description: coupon.description,
        discount,
      };
    }
  }

  const total = Math.max(0, subtotal - discount + shipping);

  return {
    cartId,
    items,
    itemCount: items.reduce((count: number, it: any) => count + it.quantity, 0),
    subtotal,
    shipping,
    discount,
    appliedCoupon,
    couponError,
    total,
    freeShippingThreshold: freeThreshold,
    amountToFreeShipping: Math.max(0, freeThreshold - subtotal),
    hasStockIssue: items.some((it: any) => it.quantity > it.availableStock || it.availableStock <= 0),
  };
}

// GET /api/cart
cartRouter.get("/", async (c) => {
  const cartId = getCartId(c);
  const coupon = c.req.query("coupon");

  // Ensure cart container exists
  await c.env.DB
    .prepare("INSERT OR IGNORE INTO carts (id, session_id) VALUES (?, ?)")
    .bind(cartId, cartId)
    .run();

  const cart = await getFullCart(c.env.DB, cartId, coupon);
  c.header("Set-Cookie", `${CART_COOKIE}=${cartId}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`);
  return c.json({ cart });
});

// POST /api/cart/items
cartRouter.post("/items", async (c) => {
  try {
    const cartId = getCartId(c);
    const body = await c.req.json();

    const schema = z.object({
      productId: z.string(),
      variantId: z.string().optional(),
      quantity: z.number().int().min(1).default(1),
    });

    const parsed = schema.safeParse(body);
    if (!parsed.success) {
      return c.json({ error: "Invalid payload", details: parsed.error.flatten() }, 400);
    }

    const { productId, variantId, quantity } = parsed.data;

    // Check product exists and active
    const product = await c.env.DB
      .prepare("SELECT id, name, status FROM products WHERE id = ?")
      .bind(productId)
      .first<{ id: string; name: string; status: string }>();

    if (!product || product.status !== "active") {
      return c.json({ error: "Product not available" }, 400);
    }

    // Determine variant and check available stock
    let targetVariantId: string | null = variantId || null;
    let availableStock = 0;

    if (targetVariantId) {
      const variant = await c.env.DB
        .prepare("SELECT id, stock, is_active FROM product_variants WHERE id = ? AND product_id = ?")
        .bind(targetVariantId, productId)
        .first<{ id: string; stock: number; is_active: number }>();

      if (!variant || !variant.is_active) {
        return c.json({ error: "Selected variant is unavailable." }, 400);
      }
      availableStock = Math.max(0, variant.stock);
    } else {
      // Find the first active variant for this product
      const defaultVariant = await c.env.DB
        .prepare("SELECT id, stock, is_active FROM product_variants WHERE product_id = ? AND is_active = 1 ORDER BY created_at ASC LIMIT 1")
        .bind(productId)
        .first<{ id: string; stock: number; is_active: number }>();

      if (defaultVariant) {
        targetVariantId = defaultVariant.id;
        availableStock = Math.max(0, defaultVariant.stock);
      }
    }

    if (availableStock <= 0) {
      return c.json({ error: `"${product.name}" is currently out of stock.` }, 400);
    }

    // Ensure cart exists
    await c.env.DB
      .prepare("INSERT OR IGNORE INTO carts (id, session_id) VALUES (?, ?)")
      .bind(cartId, cartId)
      .run();

    // Check if already in cart
    const existingItem = await c.env.DB
      .prepare("SELECT id, quantity FROM cart_items WHERE cart_id = ? AND product_id = ? AND (variant_id = ? OR (variant_id IS NULL AND ? IS NULL))")
      .bind(cartId, productId, targetVariantId, targetVariantId)
      .first<{ id: string; quantity: number }>();

    const existingQty = existingItem?.quantity || 0;
    const totalRequested = existingQty + quantity;

    if (totalRequested > availableStock) {
      return c.json({
        error: `Studio inventory limit reached. Only ${availableStock} unit${availableStock === 1 ? "" : "s"} of "${product.name}" in stock (${existingQty} already in your tray).`
      }, 400);
    }

    if (existingItem) {
      await c.env.DB
        .prepare("UPDATE cart_items SET quantity = quantity + ?, updated_at = datetime('now') WHERE id = ?")
        .bind(quantity, existingItem.id)
        .run();
    } else {
      const itemId = "cit_" + crypto.randomUUID().replace(/-/g, "").slice(0, 16);
      await c.env.DB
        .prepare("INSERT INTO cart_items (id, cart_id, product_id, variant_id, quantity) VALUES (?, ?, ?, ?, ?)")
        .bind(itemId, cartId, productId, targetVariantId, quantity)
        .run();
    }

    const updatedCart = await getFullCart(c.env.DB, cartId);
    c.header("Set-Cookie", `${CART_COOKIE}=${cartId}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`);
    return c.json({ message: "Item added to cart", cart: updatedCart });
  } catch (err: any) {
    return c.json({ error: "Server Error", message: err.message }, 500);
  }
});

// PATCH /api/cart/items/:id
cartRouter.patch("/items/:id", async (c) => {
  const cartId = getCartId(c);
  const itemId = c.req.param("id");
  const body = await c.req.json();
  const quantity = parseInt(body.quantity, 10);

  if (isNaN(quantity) || quantity < 0) {
    return c.json({ error: "Invalid quantity" }, 400);
  }

  if (quantity === 0) {
    await c.env.DB
      .prepare("DELETE FROM cart_items WHERE id = ? AND cart_id = ?")
      .bind(itemId, cartId)
      .run();
  } else {
    // Verify item exists and check stock
    const item = await c.env.DB
      .prepare(`
        SELECT 
          ci.id, ci.product_id, ci.variant_id, p.name as product_name,
          COALESCE(v.stock, (SELECT stock FROM product_variants WHERE product_id = p.id AND is_active = 1 LIMIT 1), 0) as stock
        FROM cart_items ci
        JOIN products p ON ci.product_id = p.id
        LEFT JOIN product_variants v ON ci.variant_id = v.id
        WHERE ci.id = ? AND ci.cart_id = ?
      `)
      .bind(itemId, cartId)
      .first<any>();

    if (!item) {
      return c.json({ error: "Cart item not found" }, 404);
    }

    const availableStock = Math.max(0, item.stock != null ? item.stock : 0);
    if (quantity > availableStock) {
      return c.json({
        error: `Insufficient stock for "${item.product_name}". Only ${availableStock} unit${availableStock === 1 ? "" : "s"} available.`
      }, 400);
    }

    await c.env.DB
      .prepare("UPDATE cart_items SET quantity = ?, updated_at = datetime('now') WHERE id = ? AND cart_id = ?")
      .bind(quantity, itemId, cartId)
      .run();
  }

  const updatedCart = await getFullCart(c.env.DB, cartId);
  return c.json({ cart: updatedCart });
});

// DELETE /api/cart/items/:id
cartRouter.delete("/items/:id", async (c) => {
  const cartId = getCartId(c);
  const itemId = c.req.param("id");

  await c.env.DB
    .prepare("DELETE FROM cart_items WHERE id = ? AND cart_id = ?")
    .bind(itemId, cartId)
    .run();

  const updatedCart = await getFullCart(c.env.DB, cartId);
  return c.json({ message: "Item removed", cart: updatedCart });
});
