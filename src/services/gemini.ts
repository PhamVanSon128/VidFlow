import { GoogleGenerativeAI } from '@google/generative-ai';
import { Scene, Character, Project } from '../types';
import { generateMockScenes } from './mockData';

const isDev = import.meta.env.DEV;
const GOOGLE_API_BASE = isDev
  ? '/api-google'
  : 'https://generativelanguage.googleapis.com';
const VERTEX_API_BASE = isDev
  ? '/api-vertex'
  : 'https://us-central1-aiplatform.googleapis.com';

// Generate storyboard scenes using Gemini API
export const generateStoryboard = async (
  topic: string,
  project: Project,
  character: Character,
  apiKey: string,
  isMockMode: boolean,
  textModel?: string
): Promise<Scene[]> => {
  const finalTopic = topic.trim() || project.description;

  if (isMockMode) {
    // Simulate API delay
    await new Promise((resolve) => setTimeout(resolve, 2000));
    return generateMockScenes(project.id, finalTopic, character);
  }

  if (!apiKey) {
    throw new Error('Chưa cấu hình Gemini API Key. Vui lòng vào mục Cài đặt hệ thống để cấu hình.');
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const activeTextModel = textModel || import.meta.env.VITE_DEFAULT_TEXT_MODEL || 'gemini-3.5-flash';
    const model = genAI.getGenerativeModel({
      model: activeTextModel,
      generationConfig: {
        responseMimeType: 'application/json',
      },
    });

    const prompt = `
Bạn là một đạo diễn ảo nghệ thuật hàng đầu. Hãy tạo kịch bản chi tiết cho một video ngắn định dạng dọc (Tiktok/Reels/Shorts) dựa trên chủ đề và nhân vật sau:

Thông tin dự án:
- Chủ đề video: "${finalTopic}"
- Kênh đích: ${project.destination}
- Mô tả mục tiêu kênh: "${project.description}"

Thông tin nhân vật chính tham gia kịch bản:
- Tên nhân vật: "${character.name}"
- Tính cách: "${character.personality}"
- Phong cách hình ảnh vẽ tranh: "${character.visualStyle}"

Yêu cầu kịch bản:
1. Chia kịch bản thành từ 3 đến 5 phân cảnh (mỗi phân cảnh kéo dài 3-10 giây để dễ dàng chuyển động và khớp luồng video liên tục).
2. Tổng độ dài toàn bộ kịch bản nên nằm trong khoảng 15 đến 30 giây (phù hợp video ngắn).
3. Đảm bảo tính liên kết chặt chẽ giữa các phân cảnh để khi ghép nối thành video dài 10s hoặc dài hơn không bị rời rạc.
4. Lời thoại (dialogue) phải phù hợp với tính cách nhân vật và được viết bằng Tiếng Việt trôi chảy, truyền cảm.
5. "visualDescription" phải mô tả chi tiết bối cảnh, hành động của nhân vật "${character.name}" (ví dụ: tư thế, nét mặt, quần áo theo phong cách ${character.visualStyle}) và cảnh vật xung quanh để công cụ AI tạo hình ảnh có thể vẽ chuẩn xác.

Đầu ra phải là một mảng JSON hợp lệ chứa danh sách các phân cảnh (không chứa thẻ markdown \`\`\`json hay bất kỳ văn bản giải thích nào khác), với định dạng cấu trúc như sau:
[
  {
    "sceneNumber": 1,
    "duration": 4,
    "cameraAngle": "Góc quay (ví dụ: Cận cảnh - Close-up, Góc trung - Medium Shot, Góc rộng - Wide Shot)",
    "visualDescription": "Mô tả chi tiết hình ảnh cảnh này bằng tiếng Việt để vẽ ảnh AI...",
    "dialogue": "Lời thoại hoặc lời dẫn thuyết minh tiếng Việt...",
    "transition": "Hiệu ứng chuyển cảnh (ví dụ: Zoom In, Pan Left, Fade Out, Ken Burns)"
  }
]
`;

    const result = await model.generateContent(prompt);
    const text = result.response.text();

    // Clean response just in case the AI included markdown blocks
    const cleanedText = text
      .trim()
      .replace(/^```json/i, '')
      .replace(/^```/, '')
      .replace(/```$/, '');

    const parsedScenes = JSON.parse(cleanedText) as Array<{
      sceneNumber: number;
      duration: number;
      cameraAngle: string;
      visualDescription: string;
      dialogue: string;
      transition: string;
    }>;

    // Convert to application Scene type
    let accumulatedTime = 0;
    return parsedScenes.map((s, index) => {
      const startSec = accumulatedTime;
      const endSec = accumulatedTime + s.duration;
      accumulatedTime = endSec;

      const formatTime = (sec: number) => {
        const m = Math.floor(sec / 60).toString().padStart(2, '0');
        const s = (sec % 60).toString().padStart(2, '0');
        return `${m}:${s}`;
      };

      return {
        id: `scene-${project.id}-${Date.now()}-${index}`,
        projectId: project.id,
        sceneNumber: s.sceneNumber || index + 1,
        timestampStart: formatTime(startSec),
        timestampEnd: formatTime(endSec),
        duration: s.duration,
        cameraAngle: s.cameraAngle,
        visualDescription: s.visualDescription,
        dialogue: s.dialogue,
        transition: s.transition,
        characterId: character.id,
        status: 'draft',
        // Provide a default high-quality Unsplash image matching the theme
        imageUrl: `https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=600&auto=format&fit=crop&q=80`
      };
    });

  } catch (error) {
    console.error('Error generating storyboard with Gemini API:', error);
    // Fallback to mock data in case of errors
    return generateMockScenes(project.id, finalTopic, character);
  }
};

function removeVietnameseTones(str: string): string {
  str = str.replace(/à|á|ạ|ả|ã|â|ầ|ấ|ậ|ẩ|ẫ|ă|ằ|ắ|ặ|ẳ|ẵ/g, "a");
  str = str.replace(/è|é|ẹ|ẻ|ẽ|ê|ề|ế|ệ|ể|ễ/g, "e");
  str = str.replace(/ì|í|ị|ỉ|ĩ/g, "i");
  str = str.replace(/ò|ó|ọ|ỏ|õ|ô|ồ|ố|ộ|ổ|ỗ|ơ|ờ|ớ|ợ|ở|ỡ/g, "o");
  str = str.replace(/ù|ú|ụ|ủ|ũ|ư|ừ|ứ|ự|ử|ữ/g, "u");
  str = str.replace(/ỳ|ý|ỵ|ỷ|ỹ/g, "y");
  str = str.replace(/đ/g, "d");
  str = str.replace(/À|Á|Ạ|Ả|Ã|Â|Ầ|Ấ|Ậ|Ẩ|Ẫ|Ă|Ằ|Ắ|Ặ|Ẳ|Ẵ/g, "A");
  str = str.replace(/È|É|Ẹ|Ẻ|Ẽ|Ê|Ề|Ế|Ệ|Ể|Ễ/g, "E");
  str = str.replace(/Ì|Í|Ị|Ỉ|Ĩ/g, "I");
  str = str.replace(/Ò|Ó|Ọ|Ỏ|Õ|Ô|Ồ|Ố|Ộ|Ổ|Ỗ|Ơ|Ờ|Ớ|Ợ|Ở|Ỡ/g, "O");
  str = str.replace(/Ù|Ú|Ụ|Ủ|Ũ|Ư|Ừ|Ứ|Ự|Ử|Ữ/g, "U");
  str = str.replace(/Ỳ|Ý|Ỵ|Ỷ|Ỹ/g, "Y");
  str = str.replace(/Đ/g, "D");
  return str;
}

// Generate image from prompt (simulating Imagen API or using search fallback)
export const generateImageForScene = async (
  prompt: string,
  visualStyle: string,
  apiKey: string,
  isMockMode: boolean,
  imageModel?: string // Chuyển thành optional để không bị gãy code bên ngoài UI
): Promise<string> => {
  if (isMockMode) {
    // Simulate delay
    await new Promise((resolve) => setTimeout(resolve, 1500));

    // Extract clean English-like keywords from the prompt to avoid accent issues
    const rawText = removeVietnameseTones(prompt + ' ' + visualStyle)
      .toLowerCase()
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()]/g, "") // remove punctuation
      .trim();

    // Filter out common Vietnamese stop words
    const stopWords = ['mot', 'voi', 'va', 'canh', 'trong', 'tren', 'nhung', 'cua', 'cho', 'co', 'la', 'nguoi', 'nhan', 'vat', 'hinh', 'anh', 'khi', 'de', 'nay', 'thi'];
    const keywords = rawText
      .split(/\s+/)
      .filter(word => word.length > 2 && !stopWords.includes(word))
      .slice(0, 4)
      .join(',');

    const query = keywords || 'scenery,art';
    const seed = Math.floor(Math.random() * 100000);

    return `https://loremflickr.com/800/450/${encodeURIComponent(query)}?lock=${seed}`;
  }

  if (!apiKey) {
    throw new Error('Chưa cấu hình Gemini API Key. Vui lòng vào Cài đặt để thiết lập.');
  }

  // 🎯 ĐỌC BIẾN MÔI TRƯỜNG NGAY TẠI ĐÂY ĐỂ ĐÈ CẤU HÌNH CŨ (Ưu tiên bản miễn phí từ .env)
  const envModel = import.meta.env.VITE_DEFAULT_IMAGE_MODEL?.trim();
  let activeModel = imageModel || envModel || 'gemini-3.1-flash-image';

  // Khử triệt để dòng 3.0 cũ nếu lỡ lọt lưới
  if (activeModel.includes('imagen-3.0') || activeModel === '') {
    activeModel = import.meta.env.VITE_DEFAULT_IMAGE_MODEL || 'gemini-3.1-flash-image';
  }

  const tryGenerateImage = async (
    model: string,
    prompt: string,
    visualStyle: string,
    apiKey: string
  ): Promise<string | null> => {
    const isGemini = model.startsWith('gemini');

    // 🛠 SỬA ĐỔI 1: Phân tách Endpoint hành động (Gemini dùng v1beta/generateContent, Imagen dùng v1/predict)
    const apiVersion = isGemini ? 'v1beta' : 'v1';
    const action = isGemini ? 'generateContent' : 'predict';
    const url = `${GOOGLE_API_BASE}/${apiVersion}/models/${model}:${action}?key=${apiKey}`;

    const fullPrompt = `${prompt}. Art style: ${visualStyle || 'realistic, 16:9 widescreen'}`;

    try {
      let requestBody;
      if (isGemini) {
        requestBody = {
          contents: [{ parts: [{ text: `Generate a photorealistic 16:9 vertical-aligned image of: ${fullPrompt}` }] }],
          generationConfig: {
            responseModalities: ["IMAGE"],
            response_modalities: ["IMAGE"]
          }
        };
      } else {
        // 🛠 SỬA ĐỔI 2: Payload chuẩn hóa chính xác cho cổng Imagen :predict
        requestBody = {
          instances: [{ prompt: fullPrompt }],
          parameters: {
            sampleCount: 1,
            aspectRatio: "16:9",
            outputMimeType: "image/jpeg"
          }
        };
      }

      const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      });

      if (response.status === 429) {
        console.warn(`Model ${model} bị nghẽn giới hạn tần suất (429).`);
        return 'RATE_LIMITED';
      }

      if (response.ok) {
        const result = await response.json();

        // 🛠 SỬA ĐỔI 3: Tách biệt cấu trúc bóc tách dữ liệu Base64 cho từng dòng mô hình
        if (isGemini) {
          const base64Data = result.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
          const mimeType = result.candidates?.[0]?.content?.parts?.[0]?.inlineData?.mimeType || 'image/png';
          if (base64Data) return `data:${mimeType};base64,${base64Data}`;
        } else {
          // Dòng Imagen trả về cấu trúc predictions[0].bytesBase64Encoded
          const base64Data = result.predictions?.[0]?.bytesBase64Encoded;
          if (base64Data) return `data:image/jpeg;base64,${base64Data}`;
        }
      } else {
        const errText = await response.text();
        console.warn(`API trả về lỗi cho model ${model}:`, errText);
      }
    } catch (e) {
      console.warn(`Lỗi kết nối khi gọi model ${model}:`, e);
    }

    return null;
  };

  try {
    // 1. Chạy model được cấu hình ưu tiên đọc từ .env lên
    console.log(`Đang thử tạo ảnh với model được chọn: ${activeModel}...`);
    let resultImage = await tryGenerateImage(activeModel, prompt, visualStyle, apiKey);

    if (resultImage === 'RATE_LIMITED') {
      throw new Error("Tài khoản đang bị quá tải (429 Too Many Requests). Vui lòng đợi khoảng 1 phút rồi bấm thử lại.");
    }
    if (resultImage) return resultImage;

    // 2. Vòng lặp Fallbacks an toàn miễn phí (Sạch bóng model cũ lỗi phân quyền)
    const envFallbacks = import.meta.env.VITE_IMAGE_FALLBACK_MODELS
      ? import.meta.env.VITE_IMAGE_FALLBACK_MODELS.split(',').map((s: string) => s.trim())
      : ['gemini-3.1-flash-image', 'gemini-2.5-flash-image', 'imagen-4.0-fast-generate-001'];
    const fallbacks = envFallbacks.filter((m: string) => m !== activeModel);

    for (const model of fallbacks) {
      console.log(`Model ${activeModel} thất bại, đang thử chuyển sang dự phòng: ${model}...`);
      resultImage = await tryGenerateImage(model, prompt, visualStyle, apiKey);
      if (resultImage === 'RATE_LIMITED') {
        throw new Error("Tài khoản đang bị quá tải (429 Too Many Requests). Vui lòng đợi khoảng 1 phút rồi bấm thử lại.");
      }
      if (resultImage) return resultImage;
    }

    // 3. Chẩn đoán thông minh lỗi phân quyền của tài khoản
    try {
      const listResponse = await fetch(`${GOOGLE_API_BASE}/v1/models?key=${apiKey}`);
      if (listResponse.ok) {
        const listJson = await listResponse.json();
        const modelNames = listJson.models?.map((m: any) => m.name.replace('models/', '')) || [];
        console.error("Danh sách model thực tế được cấp quyền:", modelNames);

        const hasImagePermission = modelNames.some((m: string) => m.includes('image') || m.startsWith('imagen'));
        if (!hasImagePermission) {
          throw new Error("Tài khoản API Key này chưa mở quyền năng sinh đa phương thức ảnh. Vui lòng kiểm tra lại loại tài khoản Google AI Studio.");
        }
      }
    } catch (e: any) {
      if (e.message && e.message.includes('chưa mở quyền năng')) throw e;
      console.error("Lỗi chẩn đoán hệ thống:", e);
    }

    throw new Error("Không thể sinh ảnh. Toàn bộ các model cấu hình đều báo lỗi hoặc gửi sai cấu trúc dữ liệu lên máy chủ.");
  } catch (err: any) {
    console.error("Error calling Google AI Image API:", err);
    throw new Error(err.message || "Lỗi kết nối bộ sinh ảnh AI.");
  }
};

// Generate video using Google Cloud Vertex AI Veo model (Step 3i)
export const generateVideoWithVeo = async (
  prompt: string,
  gcpProjectId: string,
  gcpAccessToken: string,
  isMockMode: boolean,
  videoModel?: string
): Promise<string> => {
  if (isMockMode || !gcpProjectId || !gcpAccessToken) {
    // Return canvas synthesis marker URL for the client-side previewer
    await new Promise((resolve) => setTimeout(resolve, 2000));
    return 'local-rendering-synthesis';
  }

  const modelName = videoModel || import.meta.env.VITE_DEFAULT_VIDEO_MODEL || 'veo-2.0-generate-001';

  try {
    const response = await fetch(`${VERTEX_API_BASE}/v1/projects/${gcpProjectId}/locations/us-central1/publishers/google/models/${modelName}:predict`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${gcpAccessToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        instances: [
          {
            prompt: prompt,
            aspectRatio: "9:16"
          }
        ]
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMsg = 'Lỗi kết nối Vertex AI Veo';
      try {
        const errorJson = JSON.parse(errorText);
        errorMsg = errorJson.error?.message || errorMsg;
      } catch (e) {
        errorMsg = `${errorText.slice(0, 150) || response.statusText} (Status: ${response.status})`;
      }
      throw new Error(errorMsg);
    }

    const data = await response.json();
    if (data.error) {
      throw new Error(data.error.message || 'Lỗi Vertex AI Veo.');
    }
    if (data.predictions?.[0]) {
      return data.predictions[0].videoUri || 'veo-generated-video-success';
    }
    return 'veo-operation-initiated';
  } catch (err: any) {
    console.error("Error with Veo API call:", err);
    throw new Error(err.message || 'Lỗi kết nối Vertex AI Veo.');
  }
};

export const testGeminiApiKey = async (apiKey: string): Promise<boolean> => {
  const cleanKey = apiKey.trim();
  if (!cleanKey) {
    throw new Error('Khóa API Key không được để trống.');
  }

  // Lấy model từ biến môi trường (Ví dụ: gemini-3.1-flash-lite)
  const modelName = import.meta.env.VITE_DEFAULT_TEXT_MODEL?.trim() || 'gemini-3.1-flash-lite';

  try {
    const response = await fetch(`${GOOGLE_API_BASE}/v1/models/${modelName}:generateContent?key=${cleanKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [{ text: 'Hello, respond with exactly the word "OK"' }]
        }],
        // Bổ sung giới hạn cấu hình để ép phản hồi text siêu ngắn, tăng tốc độ test và không tốn token
        generationConfig: {
          maxOutputTokens: 5,
          temperature: 0.1
        }
      })
    });

    if (!response.ok) {
      const errorText = await response.text();
      let errorMsg = 'Lỗi kết nối tới máy chủ Google AI Studio';
      try {
        const errorJson = JSON.parse(errorText);
        errorMsg = errorJson.error?.message || errorMsg;
      } catch (e) {
        errorMsg = `${errorText.slice(0, 150) || response.statusText} (Status: ${response.status})`;
      }
      throw new Error(errorMsg);
    }

    const result = await response.json();

    // Kiểm tra nếu kết quả trả về cấu trúc hợp lệ (chấp nhận cả phản hồi text thông thường)
    if (result.candidates?.[0]?.content?.parts?.[0]) {
      return true;
    }

    throw new Error('API kết nối thành công nhưng cấu trúc phản hồi không xác định.');
  } catch (err: any) {
    throw new Error(err.message || 'Lỗi kết nối mạng tới máy chủ Google AI Studio.');
  }
};


