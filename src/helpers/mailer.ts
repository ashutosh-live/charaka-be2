import * as nodemailer from 'nodemailer';

// create reusable transporter object using the default SMTP transport
const emailSMTPHost = process.env.EMAIL_SMTP_HOST + '';
const emailSMTPPort = +process.env.EMAIL_SMTP_PORT;
let transporter = nodemailer.createTransport({
	host: emailSMTPHost,
	port: emailSMTPPort,
	//secure: process.env.EMAIL_SMTP_SECURE, // lack of ssl commented this. You can uncomment it.
	auth: {
		user: process.env.EMAIL_SMTP_USERNAME,
		pass: process.env.EMAIL_SMTP_PASSWORD
	}
});

const send = function (from, to, subject, html, callback)
{
	// send mail with defined transport object
	// visit https://nodemailer.com/ for more options
	return transporter.sendMail({
		from: from, // sender address e.g. no-reply@xyz.com or "Fred Foo 👻" <foo@example.com>
		to: to, // list of receivers e.g. bar@example.com, baz@example.com
		subject: subject, // Subject line e.g. 'Hello ✔'
		//text: text, // plain text body e.g. Hello world?
		html: html // html body e.g. '<b>Hello world?</b>'
	}, function(err, result):any {
		if(callback) {
			callback(err, result);
		}
	});
};

const sendMultipleMail = async function (from: any, recieverEmails: string[], subject: any, encryptedProductId: string, loggedInUserDetail: any, callback?: Function) {
	// send mail with defined transport object
	// visit https://nodemailer.com/ for more options
	recieverEmails.map((to: any) => {
		return transporter.sendMail({
			from: from, // sender address e.g. no-reply@xyz.com or "Fred Foo 👻" <foo@example.com>
			to: to.email, // list of receivers e.g. bar@example.com, baz@example.com
			subject: subject, // Subject line e.g. 'Hello ✔'
			//text: text, // plain text body e.g. Hello world?
			html: `Hi ${to.first_name},<br/>
			${loggedInUserDetail.first_name} has shared a product with you,<br/>
			Please find details of the shared product by clicking on the below link <br/>
			<a href=${process.env.FE_APP_NAME + process.env.FE_PRODUCT_DETAIL_URL + encryptedProductId}>Shared Product Link</a>` // html body e.g. '<b>Hello world?</b>'
		}, function (err, result): any {
			if (callback) {
				callback && callback(err, result);
			}
		});
	});
};

export { send, sendMultipleMail };