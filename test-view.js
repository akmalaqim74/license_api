
const axios = require('axios');

async function testView() {
  try {
    const response = await axios.get('http://localhost:3000/umai/subscribe');
    console.log('Success:', response.status);
    console.log('Body length:', response.data.length);
    if (response.data.includes('Subscribe to Slot Alerts')) {
        console.log('Content Verified: Page title found.');
    } else {
        console.log('Content Verification Failed.');
    }
  } catch (error) {
    if (error.response) {
      console.log('Error Response:', error.response.status);
    } else {
      console.log('Error:', error.message);
    }
  }
}

testView();
