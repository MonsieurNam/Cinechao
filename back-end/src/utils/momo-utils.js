// src/utils/momo-utils.js
const crypto = require('crypto');

/**
 * Hàm tạo chữ ký cho MoMo
 * Theo định dạng: accessKey={accessKey}&amount={amount}&extraData={extraData}&ipnUrl={ipnUrl}&orderId={orderId}&orderInfo={orderInfo}&partnerCode={partnerCode}&redirectUrl={redirectUrl}&requestId={requestId}&requestType={requestType}
 * @param {object} params - Các tham số cần ký
 * @param {string} secretKey - Secret Key của MoMo
 * @returns {string} Chữ ký HMAC SHA256
 */
function createMomoSignature(params, secretKey) {
  const rawSignature = `accessKey=${params.accessKey}&amount=${params.amount}&extraData=${params.extraData}&ipnUrl=${params.ipnUrl}&orderId=${params.orderId}&orderInfo=${params.orderInfo}&partnerCode=${params.partnerCode}&redirectUrl=${params.redirectUrl}&requestId=${params.requestId}&requestType=${params.requestType}`;

  console.log('--- MOMO DEBUG [Raw Signature String] ---');
  console.log(rawSignature);
  console.log('-----------------------------------------');

  const signature = crypto.createHmac('sha256', secretKey)
    .update(rawSignature)
    .digest('hex');

  return signature;
}

module.exports = {
  createMomoSignature,
};