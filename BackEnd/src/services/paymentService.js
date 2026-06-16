const crypto = require("crypto");
const querystring = require("qs");
const moment = require("moment");
const axios = require("axios");

function sortObject(obj) {
  let sorted = {};
  let str = [];
  let key;
  for (key in obj) {
    if (obj.hasOwnProperty(key)) {
      str.push(encodeURIComponent(key));
    }
  }
  str.sort();
  for (key = 0; key < str.length; key++) {
    sorted[str[key]] = encodeURIComponent(obj[str[key]]).replace(/%20/g, "+");
  }
  return sorted;
}

const createVNPayUrl = (order, req) => {
  let date = new Date();
  let createDate = moment(date).format("YYYYMMDDHHmmss");

  let ipAddr = req.headers["x-forwarded-for"] ||
    req.connection.remoteAddress ||
    req.socket.remoteAddress ||
    req.connection.socket.remoteAddress;

  let tmnCode = process.env.VNP_TMNCODE || "TEST_TMN_CODE";
  let secretKey = process.env.VNP_HASHSECRET || "TEST_HASH_SECRET";
  let vnpUrl = process.env.VNP_URL || "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";
  let returnUrl = process.env.VNP_RETURN_URL || `http://${req.headers.host}/api/v1/orders/vnpay_return`;

  let orderId = order._id.toString();
  let amount = order.finalPrice;
  let bankCode = req.body.bankCode || "";

  let locale = req.body.language || "vn";
  let currCode = "VND";
  let vnp_Params = {};
  vnp_Params["vnp_Version"] = "2.1.0";
  vnp_Params["vnp_Command"] = "pay";
  vnp_Params["vnp_TmnCode"] = tmnCode;
  vnp_Params["vnp_Locale"] = locale;
  vnp_Params["vnp_CurrCode"] = currCode;
  vnp_Params["vnp_TxnRef"] = orderId;
  vnp_Params["vnp_OrderInfo"] = "Thanh toan cho ma GD:" + orderId;
  vnp_Params["vnp_OrderType"] = "other";
  vnp_Params["vnp_Amount"] = amount * 100;
  vnp_Params["vnp_ReturnUrl"] = returnUrl;
  vnp_Params["vnp_IpAddr"] = ipAddr;
  vnp_Params["vnp_CreateDate"] = createDate;
  if (bankCode !== null && bankCode !== "") {
    vnp_Params["vnp_BankCode"] = bankCode;
  }

  vnp_Params = sortObject(vnp_Params);

  let signData = querystring.stringify(vnp_Params, { encode: false });
  let hmac = crypto.createHmac("sha512", secretKey);
  let signed = hmac.update(Buffer.from(signData, "utf-8")).digest("hex");
  vnp_Params["vnp_SecureHash"] = signed;
  vnpUrl += "?" + querystring.stringify(vnp_Params, { encode: false });

  return vnpUrl;
};

const createMoMoUrl = async (order, req) => {
  const partnerCode = process.env.MOMO_PARTNER_CODE || "MOMOVIP";
  const accessKey = process.env.MOMO_ACCESS_KEY || "TEST_ACCESS_KEY";
  const secretKey = process.env.MOMO_SECRET_KEY || "TEST_SECRET_KEY";
  const endpoint = process.env.MOMO_ENDPOINT || "https://test-payment.momo.vn/v2/gateway/api/create";
  
  const orderInfo = "Thanh toán khóa học qua MoMo";
  const redirectUrl = process.env.MOMO_REDIRECT_URL || `http://${req.headers.host}/api/v1/orders/momo_return`;
  const ipnUrl = process.env.MOMO_IPN_URL || `https://your-domain.com/api/v1/orders/momo_ipn`; 
  
  const amount = order.finalPrice.toString();
  const orderId = order._id.toString();
  const requestId = orderId;
  const requestType = "captureWallet";
  const extraData = ""; 

  const rawSignature = `accessKey=${accessKey}&amount=${amount}&extraData=${extraData}&ipnUrl=${ipnUrl}&orderId=${orderId}&orderInfo=${orderInfo}&partnerCode=${partnerCode}&redirectUrl=${redirectUrl}&requestId=${requestId}&requestType=${requestType}`;
  
  const signature = crypto
    .createHmac("sha256", secretKey)
    .update(rawSignature)
    .digest("hex");

  const requestBody = {
    partnerCode: partnerCode,
    accessKey: accessKey,
    requestId: requestId,
    amount: amount,
    orderId: orderId,
    orderInfo: orderInfo,
    redirectUrl: redirectUrl,
    ipnUrl: ipnUrl,
    extraData: extraData,
    requestType: requestType,
    signature: signature,
    lang: "vi",
  };

  try {
    const result = await axios.post(endpoint, requestBody);
    return result.data.payUrl;
  } catch (error) {
    console.error("MoMo Error:", error.response?.data || error.message);
    throw new Error("Lỗi khi tạo URL thanh toán MoMo");
  }
};

module.exports = {
  createVNPayUrl,
  createMoMoUrl,
  sortObject
};
