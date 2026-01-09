
const axios = require('axios');

async function testSubscribe() {
  try {
    const response = await axios.post('http://localhost:3000/umai/api/subscribers', {
      name: 'Test User',
      notificationMethod: 'telegram',
      telegramChatId: '12345',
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
