import { env } from "@/common/utils/envConfig";
import axios from "axios";

export class WhatsappService {
    readonly whatsappToken = env.WHATSAPP_TOKEN;

    async sendWhatsappMessage(mobileNo: string, message: string) {
        console.log("whatsapp trigger");
        try {
            const response = await axios({
                url: 'https://graph.facebook.com/v21.0/551089261423618/messages',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${this.whatsappToken}`
                },
                data: {
                    "messaging_product": "whatsapp",
                    "to": mobileNo,
                    "type": "text",
                    "text": {
                        body: message
                    }
                }
            })

        } catch (ex) {
            console.log(ex);
        }

    }

    async sendWhatsappOTP(mobileNo: string, otp: number): Promise<void> {
        try {
            const sendOTP = await axios(
                {
                    url: 'https://graph.facebook.com/v21.0/551089261423618/messages',
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${this.whatsappToken}`
                    },
                    data: {
                        "messaging_product": "whatsapp",
                        "to": mobileNo,
                        "type": "template",
                        "template": {
                            "name": "verification_code",
                            "language": {
                                "code": "en_US"
                            },
                            components: [
                                {
                                    type: "body",
                                    parameters: [
                                        {
                                            type: "text",
                                            text: otp,
                                        },
                                    ]
                                },
                                {
                                    "type": "button",
                                    "sub_type": "url",
                                    "index": "0",
                                    "parameters": [
                                        {
                                            "type": "text",
                                            "text": otp
                                        }
                                    ]
                                }
                            ],

                        }
                    }
                }
            )

        } catch (ex) {
            console.log(ex);
        }


    }
}
export const whatsappService = new WhatsappService();


