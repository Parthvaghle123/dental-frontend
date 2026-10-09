import Cookies from "js-cookie";
import { apiFetch } from "./api";

// 1. Fetch all subscription plans
export async function fetchSubscriptionPlans() {
  try {
    const res = await apiFetch("/subscription/plans", {
      requireAuth: false,
      skipCache: true,
    });
    if (!res.ok) {
      return [];
    }
    const data = await res.json();
    // Support either array directly or envelope data format { data: [...] }
    return Array.isArray(data) ? data : (data.data || []);
  } catch (error) {
    console.error("Error fetching subscription plans:", error);
    return [];
  }
}

// 2. Load Razorpay Checkout SDK dynamically
export function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (typeof window === "undefined") return resolve(false);
    if (window.Razorpay) return resolve(true);

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

// 3. Initiate checkout & open Razorpay modal (or complete 100% credit activation)
export async function initiateSubscriptionCheckout({
  planId,
  planName = "DentCare360 Subscription",
  referralCode,
  useCredits,
  onSuccess,
  onError,
  onDismiss,
}) {
  try {
    const token = Cookies.get("access_token");
    if (!token) {
      if (typeof window !== "undefined") {
        window.location.href = `/login?redirect=/pricing`;
      }
      if (onError) {
        onError(new Error("Please login to subscribe to a plan."));
      }
      return;
    }

    // Step A: Call backend POST /subscription/checkout
    const payload = {
      plan_id: planId,
    };
    if (referralCode && typeof referralCode === "string" && referralCode.trim()) {
      payload.referral_code = referralCode.trim().toUpperCase();
    }
    if (useCredits) {
      payload.use_credits = true;
    }

    const checkoutRes = await apiFetch("/subscription/checkout", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      skipCache: true,
    });

    if (!checkoutRes.ok) {
      const errData = await checkoutRes.json().catch(() => ({}));
      throw new Error(errData.message || "Failed to initiate checkout. Please try again.");
    }

    const orderData = await checkoutRes.json();
    const result = orderData.data || orderData;

    // If 100% covered by credits (Zero payable amount)
    if (result.zeroPayment) {
      if (typeof window !== "undefined") {
        window.dispatchEvent(new Event("creditsUpdated"));
      }
      if (onSuccess) {
        onSuccess(result);
      }
      return;
    }

    const { orderId, amount, currency, keyId } = result;

    if (!orderId || !keyId) {
      throw new Error("Invalid checkout parameters received from server.");
    }

    // Step B: Ensure Razorpay SDK is loaded
    const isLoaded = await loadRazorpayScript();
    if (!isLoaded) {
      throw new Error("Failed to load Razorpay Payment Gateway. Please check your internet connection.");
    }

    // Step C: Initialize Razorpay Checkout Modal
    const options = {
      key: keyId,
      amount: amount,
      currency: currency || "INR",
      name: "DentCare360",
      description: `${planName}`,
      order_id: orderId,
      modal: {
        ondismiss: function () {
          console.log("Razorpay checkout popup closed by user.");
          if (onDismiss) {
            onDismiss();
          }
        },
      },
      handler: async function (razorpayResponse) {
        try {
          // Step D: Verify Payment on Backend
          const verifyRes = await apiFetch("/subscription/verify", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              razorpay_order_id: razorpayResponse.razorpay_order_id,
              razorpay_payment_id: razorpayResponse.razorpay_payment_id,
              razorpay_signature: razorpayResponse.razorpay_signature,
            }),
            skipCache: true,
          });

          if (!verifyRes.ok) {
            const verifyErr = await verifyRes.json().catch(() => ({}));
            throw new Error(verifyErr.message || "Payment verification failed.");
          }

          const verifyResult = await verifyRes.json();
          if (typeof window !== "undefined") {
            window.dispatchEvent(new Event("creditsUpdated"));
          }
          if (onSuccess) {
            onSuccess(verifyResult);
          }
        } catch (verifyError) {
          console.error("Payment verification error:", verifyError);
          if (onError) {
            onError(verifyError);
          }
        }
      },
      theme: {
        color: "#2563eb",
      },
    };

    const rzp = new window.Razorpay(options);
    rzp.on("payment.failed", function (response) {
      console.error("Razorpay Payment Failed:", response.error);
      if (onError) {
        onError(new Error(response.error?.description || "Payment failed"));
      }
    });

    rzp.open();
  } catch (err) {
    console.error("Subscription Checkout error:", err);
    if (onError) {
      onError(err);
    }
  }
}
