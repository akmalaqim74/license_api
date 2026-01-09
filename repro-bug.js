
const axios = require('axios');

async function testSubscribe() {
  try {
    // Simulate the exact payload from the new form
    const response = await axios.post('http://localhost:3000/umai/api/subscribers', {
      name: 'Bug Repro User',
      notificationMethod: 'telegram',
      email: '',
      phone: '',
      telegramChatId: '', // Empty, which should convert to null
      partySize: 4,
      preferredSessions: []
    });
    console.log('Success:', response.status, response.data);
  } catch (error) {
    if (error.response) {
      console.log('Error Response:', error.response.status, error.response.data);
    } else {
      console.log('Error:', error.message);
    }
  }
}

testSubscribe();
