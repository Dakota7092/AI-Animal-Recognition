// index.js
const { callHunyuanAPI } = require('../../utils/hunyuan.js');

// 动物emoji映射表（按优先级排序，更具体的在前）
const ANIMAL_EMOJI_MAP = {
  '猫头鹰': '🦉',
  '猫': '🐱',
  '柯基': '🐕',
  '金毛': '🐕',
  '哈士奇': '🐺',
  '拉布拉多': '🐕',
  '泰迪': '🐕',
  '比熊': '🐕',
  '博美': '🐕',
  '柴犬': '🐕',
  '德国牧羊犬': '🐕',
  '猎豹': '🐆',
  '狮子': '🦁',
  '老虎': '🐯',
  '熊猫': '🐼',
  '大象': '🐘',
  '长颈鹿': '🦒',
  '斑马': '🦓',
  '犀牛': '🦏',
  '河马': '🦛',
  '狼': '🐺',
  '狐狸': '🦊',
  '熊': '🐻',
  '考拉': '🐨',
  '猴子': '🐵',
  '黑猩猩': '🦍',
  '狗': '🐕',
  '兔子': '🐰',
  '马': '🐴',
  '驴': '🫏',
  '猪': '🐷',
  '牛': '🐮',
  '羊': '🐑',
  '山羊': '🐐',
  '鹿': '🦌',
  '骆驼': '🐫',
  '龙': '🐉',
  '凤凰': '🦅',
  '独角兽': '🦄',
  '鲤鱼': '🐟',
  '鲸鱼': '🐋',
  '海豚': '🐬',
  '鲨鱼': '🦈',
  '企鹅': '🐧',
  '鸟': '🐦',
  '鹰': '🦅',
  '孔雀': '🦚',
  '蝴蝶': '🦋',
  '蜜蜂': '🐝',
  '蚂蚁': '🐜',
  '蜘蛛': '🕷️',
  '蛇': '🐍',
  '蜥蜴': '🦎',
  '乌龟': '🐢',
  '鳄鱼': '🐊',
  '青蛙': '🐸',
  '鸭子': '🦆',
  '鹅': '🦢',
  '鸡': '🐔',
  '火烈鸟': '🦩',
  '恐龙': '🦖',
  '霸王龙': '🦖',
  '神话': '🐲',
  '神兽': '🐉'
};

Page({
  data: {
    imagePath: '',
    displayImagePath: '',
    showImage: false,
    result: '',
    animalEmoji: '',
    loading: false
  },

  /**
   * 选择图片
   */
  chooseImage: function() {
    const that = this;
    wx.chooseImage({
      count: 1,
      sizeType: ['compressed'],
      sourceType: ['album', 'camera'],
      success: function(res) {
        const tempFilePath = res.tempFilePaths[0];
        console.log('=== 选择图片成功 ===');
        console.log('原始路径:', tempFilePath);
        that.setData({
          imagePath: tempFilePath,
          displayImagePath: tempFilePath,
          showImage: true,
          result: '',
          animalEmoji: '',
          loading: true
        }, function() {
          console.log('初始setData完成:');
          console.log('- displayImagePath:', that.data.displayImagePath);
          console.log('- showImage:', that.data.showImage);
          console.log('- loading:', that.data.loading);
        });
        that.compressAndProcessImage(tempFilePath);
      },
      fail: function(err) {
        console.error('选择图片失败', err);
        wx.showToast({
          title: '选择图片失败',
          icon: 'none'
        });
      }
    });
  },

  /**
   * 拍照
   */
  takePhoto: function() {
    const that = this;
    wx.chooseMedia({
      count: 1,
      mediaType: ['image'],
      sourceType: ['camera'],
      camera: 'back',
      success: function(res) {
        const tempFilePath = res.tempFiles[0].tempFilePath;
        that.setData({
          imagePath: tempFilePath,
          displayImagePath: tempFilePath,
          showImage: true,
          result: '',
          animalEmoji: '',
          loading: true
        });
        that.compressAndProcessImage(tempFilePath);
      },
      fail: function(err) {
        wx.showToast({ title: '拍照失败', icon: 'none' });
      }
    });
  },

  /**
   * 压缩并处理图片
   */
  compressAndProcessImage: function(filePath) {
    const that = this;
    console.log('开始压缩图片，原始路径:', filePath);
    console.log('压缩前showImage:', that.data.showImage);
    console.log('压缩前displayImagePath:', that.data.displayImagePath);

    wx.compressImage({
      src: filePath,
      quality: 60,
      success: function(compressRes) {
        console.log('图片压缩成功:', compressRes.tempFilePath);
        that.setData({
          displayImagePath: compressRes.tempFilePath,
          showImage: true
        }, function() {
          console.log('压缩后setData回调:');
          console.log('- displayImagePath:', that.data.displayImagePath);
          console.log('- showImage:', that.data.showImage);
        });
        that.imageToBase64(compressRes.tempFilePath);
      },
      fail: function(err) {
        console.error('图片压缩失败，使用原图:', err);
        that.setData({
          displayImagePath: filePath,
          showImage: true
        });
        that.imageToBase64(filePath);
      }
    });
  },

  /**
   * 图片转base64
   */
  imageToBase64: function(filePath) {
    const that = this;
    wx.getFileSystemManager().readFile({
      filePath: filePath,
      encoding: 'base64',
      success: function(res) {
        let base64Data = res.data;

        // 检查base64数据大小，如果太大则截断
        const maxSize = 2 * 1024 * 1024;  // 2MB
        if (base64Data.length > maxSize) {
          console.warn('Base64数据过大，当前长度:', base64Data.length, '进行截断处理');
          // 截断到合适大小（保留约1.5MB的数据）
          base64Data = base64Data.substring(0, Math.floor(maxSize * 0.75));
          console.log('截断后长度:', base64Data.length);
        }

        // 调用混元API识别
        that.recognizeImage(base64Data);
      },
      fail: function(err) {
        console.error('读取图片失败', err);
        that.setData({ loading: false });
        wx.showToast({
          title: '图片处理失败',
          icon: 'none'
        });
      }
    });
  },

  /**
   * 提取动物emoji
   */
  extractAnimalEmoji: function(result) {
    console.log('开始匹配emoji，识别结果:', result);
    for (const animal in ANIMAL_EMOJI_MAP) {
      if (result.includes(animal)) {
        console.log('匹配到动物:', animal, 'emoji:', ANIMAL_EMOJI_MAP[animal]);
        return ANIMAL_EMOJI_MAP[animal];
      }
    }
    console.log('未匹配到动物，使用默认猫emoji');
    // 默认返回猫emoji（包含猫、猫头鹰等猫科动物）
    return '🐱';
  },

  /**
   * 调用混元API识别图片
   */
  recognizeImage: async function(base64Data) {
    const that = this;
    try {
      console.log('开始识别图片，base64长度:', base64Data.length);
      console.log('识别前状态:');
      console.log('- displayImagePath:', that.data.displayImagePath);
      console.log('- showImage:', that.data.showImage);
      console.log('- loading:', that.data.loading);

      const result = await callHunyuanAPI(base64Data);
      console.log('识别成功，结果:', result);

      // 提取动物emoji
      const animalEmoji = that.extractAnimalEmoji(result);
      console.log('匹配到的emoji:', animalEmoji);

      console.log('=== 识别成功，准备更新状态 ===');
      console.log('当前 displayImagePath:', that.data.displayImagePath);
      console.log('即将更新的数据:', {
        result: result,
        animalEmoji: animalEmoji,
        loading: false,
        showImage: true,
        displayImagePath: that.data.displayImagePath
      });

      that.setData({
        result: result,
        animalEmoji: animalEmoji,
        loading: false,
        showImage: true,
        displayImagePath: that.data.displayImagePath
      }, function() {
        console.log('=== setData 回调执行 ===');
        console.log('回调后 displayImagePath:', that.data.displayImagePath);
        console.log('回调后 displayImagePath类型:', typeof that.data.displayImagePath);
        console.log('回调后 displayImagePath长度:', that.data.displayImagePath ? that.data.displayImagePath.length : 0);
        console.log('回调后 showImage:', that.data.showImage);
        console.log('回调后 animalEmoji:', that.data.animalEmoji);
        console.log('回调后 loading:', that.data.loading);
        console.log('图片应该显示了');
      });

      console.log('=== 识别完成，状态更新 ===');
      console.log('- displayImagePath:', that.data.displayImagePath);
      console.log('- displayImagePath是否存在:', !!that.data.displayImagePath);
      console.log('- showImage:', that.data.showImage);
      console.log('- loading:', that.data.loading);
      console.log('- result:', that.data.result);
      console.log('- animalEmoji:', that.data.animalEmoji);
      console.log('- 应该显示图片吗?:', that.data.displayImagePath && that.data.showImage);
    } catch (err) {
      console.error('识别失败完整错误信息:', err);
      that.setData({ loading: false });
      wx.showModal({
        title: '识别失败',
        content: err.message || '请查看控制台获取详细错误信息',
        showCancel: false
      });
    }
  },

  /**
   * 图片加载成功
   */
  onImageLoad: function(e) {
    console.log('=== 图片加载成功 ===');
    console.log('图片详情:', e.detail);
    console.log('当前 displayImagePath:', this.data.displayImagePath);
  },

  /**
   * 图片加载失败
   */
  onImageError: function(e) {
    console.error('=== 图片加载失败 ===');
    console.error('错误详情:', e.detail);
    console.error('当前 displayImagePath:', this.data.displayImagePath);
    wx.showToast({
      title: '图片加载失败',
      icon: 'none'
    });
  }
});
