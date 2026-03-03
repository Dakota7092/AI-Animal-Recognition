// 混元大模型API调用工具
const HUNYUAN_CONFIG = {
  apiUrl: 'https://tcamp.qq.com/openai/chat/completions',
  apiKey: 'mTIUaeYu2TEGcTDu7eFb628a25484b76Bc052d5971D81c5d'
};

/**
 * 调用混元API进行图片识别
 * @param {string} base64Data - 图片的base64数据
 * @returns {Promise<string>} - 返回识别结果的Promise
 */
/**
 * 调用混元视觉API进行图片内容识别
 * @param {string} base64Data - 图片的Base64编码数据
 * @returns {Promise<string>} 解析后的识别结果文本
 * @throws {Error} 当API请求失败或返回数据格式错误时抛出异常
 * @throws {Error} 当域名未配置时抛出包含配置提示的错误
 */
function callHunyuanAPI(base64Data) {
  return new Promise((resolve, reject) => {
    console.log('=== 开始调用混元API ===');
    console.log('API URL:', HUNYUAN_CONFIG.apiUrl);
    console.log('Base64数据长度:', base64Data ? base64Data.length : 0);

    wx.request({
      url: HUNYUAN_CONFIG.apiUrl,
      method: 'POST',
      header: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${HUNYUAN_CONFIG.apiKey}`
      },
      data: {
        model: "hunyuan-vision",
        messages: [
          {
            role: 'user',
            content: [
              {
                "type": "text",
                "text": "请识别这张图片中的动物或神话动物，告诉我是什么动物或神话动物、相关的养育知识或传说，以及根据图片内容生成一段对于该动物/神兽外表的描述。请按以下格式回答：\n动物名称：\n养育知识或相关传说：\n动物/神兽外表："
              },
              {
                "type": "image_url",
                "image_url": {
                  "url": `data:image/jpeg;base64,${base64Data}`
                }
              }
            ]
          }
        ]
      },
      success: (res) => {
        console.log('API响应成功，statusCode:', res.statusCode);
        console.log('响应数据:', res.data);

        if (res.statusCode === 200) {
          if (res.data?.choices?.[0]?.message?.content) {
            console.log('识别成功');
            resolve(res.data.choices[0].message.content);
          } else {
            console.error('返回数据格式错误:', res.data);
            reject(new Error('返回数据格式错误: ' + JSON.stringify(res.data)));
          }
        } else {
          console.error('API返回错误状态码:', res.statusCode, res.data);
          reject(new Error(`API错误: ${res.statusCode} - ${JSON.stringify(res.data)}`));
        }
      },
      fail: (err) => {
        console.error('API请求失败:', err);

        // 提供更友好的错误提示
        if (err.errMsg && err.errMsg.includes('url not in domain list')) {
          reject(new Error('域名未配置：请在微信开发者工具中关闭域名校验（详情-不校验合法域名），或在微信公众平台配置合法域名 https://tcamp.qq.com'));
        } else {
          reject(err);
        }
      }
    });
  });
}

module.exports = {
  callHunyuanAPI
};
