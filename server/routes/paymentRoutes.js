const express = require('express');
const crypto = require('crypto');
const Razorpay = require('razorpay');

const router = express.Router();

const hasRazorpayKeys =
  Boolean(process.env.RAZORPAY_KEY_ID) && Boolean(process.env.RAZORPAY_KEY_SECRET);

const razorpayInstance = hasRazorpayKeys
  ? new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    })
  : null;

// POST /api/payment/create-order
router.post('/create-order', async (req, res) => {
  try {
    const amountInRupees = Number(req.body?.amount || 0);
    if (!amountInRupees || amountInRupees <= 0) {
      return res.status(400).json({ message: 'Valid amount required hai.' });
    }

    if (!razorpayInstance) {
      return res.json({
        gatewayMode: 'demo',
        order: {
          id: `order_demo_${Date.now()}`,
          amount: Math.round(amountInRupees * 100),
          currency: 'INR',
        },
        keyId: null,
      });
    }

    const order = await razorpayInstance.orders.create({
      amount: Math.round(amountInRupees * 100), // paise mein convert
      currency: 'INR',
      receipt: `rcpt_${Date.now()}`,
    });

    return res.json({
      gatewayMode: 'razorpay',
      order,
      keyId: process.env.RAZORPAY_KEY_ID,
    });
  } catch (err) {
    return res.status(500).json({
      message: 'Payment order create nahi ho paya.',
      error: err.message,
    });
  }
});

// POST /api/payment/verify
router.post('/verify', async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      gatewayMode,
    } = req.body || {};

    if (gatewayMode === 'demo' || !hasRazorpayKeys) {
      return res.json({
        verified: true,
        transactionId: razorpay_payment_id || `TXN${Math.floor(10000000 + Math.random() * 90000000)}`,
      });
    }

    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body)
      .digest('hex');

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ verified: false, message: 'Payment signature invalid hai.' });
    }

    return res.json({
      verified: true,
      transactionId: razorpay_payment_id,
    });
  } catch (err) {
    return res.status(500).json({
      verified: false,
      message: 'Payment verification mein error aaya.',
      error: err.message,
    });
  }
});

module.exports = router;