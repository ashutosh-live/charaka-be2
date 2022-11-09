require('dotenv').config();

const accountSid = process.env.TWILLIO_ACCOUNT_SID;
const authToken = process.env.TWILLIO_AUTH_TOKEN;

const sendSms = (phone, message) => {
  const client = require('twilio')(accountSid, authToken);
  client.messages
    .create({
       body: message,
       from: process.env.TWILLIO_NUMBER,
       to: phone
     })
    .then(message => {return message.sid})
    .catch(err => console.log(err))
}

export default sendSms ;