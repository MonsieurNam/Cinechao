// src/utils/vnpay-utils.js 
const crypto = require('crypto');
const querystring = require('qs');

function sortObject(obj) {
  const sorted = {};
  const keys = Object.keys(obj);
  keys.sort((a,b) => a.localeCompare(b));
  for (const key of keys) {
    sorted[key] = obj[key];
  }
  return sorted;
}

/**
 * @param {object} params
 * @returns {string}
 */
function buildQueryString(params) {
    return querystring.stringify(params, { encode: false });
}

function createSecureHash(params, secretKey) {
  const sortedParams = sortObject(params);
  const signData = querystring.stringify(sortedParams, { encode: false });

  console.log('--- VNPAY DEBUG [String to Sign] ---');
  console.log(signData);
  console.log('------------------------------------');

  const hmac = crypto.createHmac("sha512", secretKey);
  const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest("hex");
  
  return signed;
}

module.exports = {
  sortObject,
  createSecureHash,
  buildQueryString,
};