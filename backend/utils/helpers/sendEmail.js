import { Resend } from "resend";

const sendEmail = async ({ to, subject, text, html }) => {
	if (!process.env.RESEND_API_KEY) {
		const msg = "Missing RESEND_API_KEY environment variable";
		console.error(msg);
		throw new Error(msg);
	}

	const resend = new Resend(process.env.RESEND_API_KEY);

	const from = process.env.RESEND_FROM_EMAIL || process.env.EMAIL_FROM;
	if (!from) {
		const msg = "Missing RESEND_FROM_EMAIL or EMAIL_FROM environment variable";
		console.error(msg);
		throw new Error(msg);
	}

	const htmlContent = html || (text ? `<p>${text}</p>` : undefined);

	try {
		const response = await resend.emails.send({
			from,
			to,
			subject,
			text,
			html: htmlContent,
		});

		console.log("Email sent via Resend:", response && (response.id || response));
		return response;
	} catch (err) {
		console.error("Error sending email via Resend:", err && err.message ? err.message : err);
		throw err;
	}
};

export default sendEmail;
