require('dotenv').config();

const accountSid = process.env.TWILLIO_ACCOUNT_SID;
const authToken = process.env.TWILLIO_AUTH_TOKEN;

const sendSms = async (phone, message, callback) => {
  const client = require('twilio')(accountSid, authToken);
  return await client.messages
    .create({
      body: message,
      from: process.env.TWILLIO_NUMBER,
      to: phone
    })
    .then(message => {
      return callback(false, message.sid)
    })
    .catch(err => { return callback(true, err) });
}

export default sendSms ;