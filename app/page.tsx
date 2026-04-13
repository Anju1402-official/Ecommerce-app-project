"use client";

import { useState } from "react";

type Product = {
  id: number;
  name: string;
  price: number;
};

type CheckoutResponse = {
  url?: string;
  error?: string;
};

const products: Product[] = [
  { id: 1, name: "iPhone 15", price: 799 },
  { id: 2, name: "Nike Shoes", price: 120 },
  { id: 3, name: "Headphones", price: 99 },
];

export default function Home() {
  const [cart, setCart] = useState<Product[]>([]);

  const addToCart = (product: Product) => {
    const existing = cart.find((item) => item.id === product.id);

    if (existing) {
      alert("Item already in cart");
      return;
    }

    setCart([...cart, product]);
  };

  const removeFromCart = (id: number) => {
    setCart(cart.filter((item) => item.id !== id));
  };

  const total = cart.reduce((sum, item) => sum + item.price, 0);

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert("Your cart is empty");
      return;
    }

    const res = await fetch("/api/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ items: cart }),
    });

    const data = (await res.json()) as CheckoutResponse;

    if (!res.ok || !data.url) {
      alert(data.error ?? "Checkout failed");
      return;
    }

    window.location.href = data.url;
  };

  return (
    <main className="min-h-screen bg-black p-10 text-white">
      <h1 className="mb-8 text-center text-4xl font-bold">
        My E-Commerce Store
      </h1>

      <p className="mb-6 text-center">Cart Items: {cart.length}</p>

      <div className="mb-8">
        <h2 className="mb-3 text-2xl font-semibold">Cart:</h2>

        {cart.length === 0 ? (
          <p className="text-gray-400">Cart is empty</p>
        ) : (
          <ul>
            {cart.map((item) => (
              <li key={item.id} className="mb-2 flex items-center gap-4">
                <span>
                  {item.name} - ${item.price}
                </span>

                <button
                  onClick={() => removeFromCart(item.id)}
                  className="rounded bg-red-500 px-2 py-1 text-white"
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-4 text-lg font-semibold">Total: ${total}</p>

        <button
          className="mt-4 rounded bg-green-500 px-4 py-2 text-white"
          onClick={handleCheckout}
        >
          Checkout
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {products.map((product) => (
          <div
            key={product.id}
            className="rounded-lg border border-gray-700 p-5"
          >
            <h2 className="text-xl font-semibold">{product.name}</h2>
            <p className="text-gray-400">${product.price}</p>

            <button
              onClick={() => addToCart(product)}
              className="mt-3 rounded bg-white px-4 py-2 text-black"
            >
              Add to Cart
            </button>
          </div>
        ))}
      </div>
    </main>
  );
}
