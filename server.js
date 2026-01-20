require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000; // match this with front-end

app.use(cors());
app.use(express.json());

app.post('/api/send-whatsapp', async (req, res) => {
  try {
    console.log('Incoming booking:', req.body);

    const { name, email, phone, date, time, message } = req.body;

    const textBody = `
New Booking Request:

Name: ${name}
Email: ${email}
Phone: ${phone}
Date: ${date}
Time: ${time}
Message: ${message}
`.trim();

    // IMPORTANT: WhatsApp expects number WITHOUT "+" sign
    const toNumber = process.env.WA_RECIPIENT_PHONE.replace('+', '');

    const url = `https://graph.facebook.com/v20.0/${process.env.WA_PHONE_NUMBER_ID}/messages`;

    const data = {
      messaging_product: 'whatsapp',
      to: toNumber,
      type: 'text',
      text: { body: textBody }
    };

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${process.env.WA_ACCESS_TOKEN}`
    };

    const response = await axios.post(url, data, { headers });

    console.log('WhatsApp API response:', response.data);
    res.json({ success: true, data: response.data });
  } catch (error) {
    console.error(
      'Error sending WhatsApp:',
      error.response?.data || error.message
    );
    res.status(500).json({
      success: false,
      error: error.response?.data || error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});