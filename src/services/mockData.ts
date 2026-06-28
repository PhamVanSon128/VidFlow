import { Character, Project, Scene } from '../types';

export const MOCK_CHARACTERS: Character[] = [
  {
    id: 'char-1',
    name: 'Minh Trí',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    personality: 'Thông thái, lịch thiệp, giọng nói trầm ấm và rõ ràng.',
    gender: 'Male',
    visualStyle: 'Hoạt hình 3D Pixar, trang phục cổ trang/lịch sự',
    voiceType: 'vi-VN-Standard-B',
    description: 'Thích hợp cho các video kể chuyện lịch sử, kiến thức đời sống, khoa học.'
  },
  {
    id: 'char-2',
    name: 'Hải Yến',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    personality: 'Năng động, tươi vui, giọng nói truyền cảm hứng và tốc độ nhanh.',
    gender: 'Female',
    visualStyle: 'Anime hiện đại, phong cách Cyberpunk năng động',
    voiceType: 'vi-VN-Standard-A',
    description: 'Thích hợp cho các video review công nghệ, xu hướng giới trẻ, tin tức nhanh.'
  },
  {
    id: 'char-3',
    name: 'Thầy Giáo Sơn',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&auto=format&fit=crop&q=80',
    personality: 'Hài hước, gần gũi, hay dùng ví dụ thực tế và dí dỏm.',
    gender: 'Male',
    visualStyle: '3D Disney Render, đeo kính cận, phong cách thân thiện',
    voiceType: 'vi-VN-Standard-C',
    description: 'Thích hợp cho các video học tập, tóm tắt sách, bài học kinh nghiệm cuộc sống.'
  }
];

export const MOCK_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    name: 'Góc Lịch Sử Việt Nam',
    destination: 'Tiktok',
    description: 'Kênh kể lại các chiến tích lịch sử, nhân vật hào hùng của Việt Nam dưới dạng phim ngắn đồ họa 3D dễ hiểu.',
    schedulerActive: true,
    schedulerTime: '09:00',
    schedulerDays: ['T2', 'T4', 'T6'],
    characterId: 'char-1',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 'proj-2',
    name: 'Cực Công Nghệ Review',
    destination: 'Reel',
    description: 'Tổng hợp và đánh giá nhanh các sản phẩm công nghệ hot, điện thoại, laptop mới nhất.',
    schedulerActive: false,
    schedulerTime: '20:00',
    schedulerDays: ['T7'],
    characterId: 'char-2',
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
  }
];

// Helper to generate mock scenes based on a topic
export const generateMockScenes = (projectId: string, topic: string, character: Character): Scene[] => {
  const cleanTopic = topic.trim().toLowerCase();
  
  if (cleanTopic.includes('lịch sử') || cleanTopic.includes('quá khứ') || cleanTopic.includes('vua') || cleanTopic.includes('chiến tranh')) {
    return [
      {
        id: `scene-${projectId}-1`,
        projectId,
        sceneNumber: 1,
        timestampStart: '00:00',
        timestampEnd: '00:03',
        duration: 3,
        cameraAngle: 'Góc rộng (Wide Shot)',
        visualDescription: 'Bình minh rực rỡ chiếu sáng một thành trì cổ kính thời nhà Lý, khói sương mờ ảo quanh cổng thành bằng đá hùng vĩ.',
        dialogue: `Chào các bạn, hôm nay chúng ta sẽ ngược dòng lịch sử để tìm hiểu về một trong những trang sử hào hùng nhất của dân tộc.`,
        transition: 'Fade In',
        characterId: character.id,
        status: 'draft',
        imageUrl: 'https://images.unsplash.com/photo-1508739773434-c26b3d09e071?w=600&auto=format&fit=crop&q=80'
      },
      {
        id: `scene-${projectId}-2`,
        projectId,
        sceneNumber: 2,
        timestampStart: '00:03',
        timestampEnd: '00:07',
        duration: 4,
        cameraAngle: 'Góc cận cảnh (Close-up)',
        visualDescription: 'Một vị tướng quân trẻ trung dũng mãnh đứng trên chiến thuyền, tay cầm kiếm báu, ánh mắt hướng về phía sông Bạch Đằng cuồn cuộn sóng.',
        dialogue: `Trận chiến trên sông Bạch Đằng không chỉ là đỉnh cao chiến thuật mà còn là minh chứng cho trí tuệ vượt thời đại của quân dân ta.`,
        transition: 'Zoom In',
        characterId: character.id,
        status: 'draft',
        imageUrl: 'https://images.unsplash.com/photo-1599707367072-cd6ada2bc375?w=600&auto=format&fit=crop&q=80'
      },
      {
        id: `scene-${projectId}-3`,
        projectId,
        sceneNumber: 3,
        timestampStart: '00:07',
        timestampEnd: '00:10',
        duration: 3,
        cameraAngle: 'Góc trung cảnh (Medium Shot)',
        visualDescription: 'Hình ảnh bản đồ cổ với những mũi tên chiến thuật đỏ rực mô tả thế trận vườn không nhà trống đầy sáng tạo.',
        dialogue: `Bằng cách cắm cọc gỗ nhọn dưới lòng sông, chúng ta đã xoay chuyển thế trận cực kỳ ngoạn mục. Hãy cùng khám phá chi tiết nhé!`,
        transition: 'Pan Right',
        characterId: character.id,
        status: 'draft',
        imageUrl: 'https://images.unsplash.com/photo-1524661135-423995f22d0b?w=600&auto=format&fit=crop&q=80'
      }
    ];
  }
  
  if (cleanTopic.includes('công nghệ') || cleanTopic.includes('điện thoại') || cleanTopic.includes('review') || cleanTopic.includes('máy tính')) {
    return [
      {
        id: `scene-${projectId}-1`,
        projectId,
        sceneNumber: 1,
        timestampStart: '00:00',
        timestampEnd: '00:03',
        duration: 3,
        cameraAngle: 'Góc nghiêng (Dutch Angle)',
        visualDescription: 'Thiết bị điện thoại thông minh tương lai bóng bẩy, mặt lưng kính đổi màu phản chiếu ánh đèn neon RGB đầy màu sắc.',
        dialogue: `Đây có phải là chiếc smartphone đỉnh nhất năm nay? Hãy cùng mình đánh giá cực nhanh siêu phẩm này trong 10 giây!`,
        transition: 'Zoom Out',
        characterId: character.id,
        status: 'draft',
        imageUrl: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80'
      },
      {
        id: `scene-${projectId}-2`,
        projectId,
        sceneNumber: 2,
        timestampStart: '00:03',
        timestampEnd: '00:06',
        duration: 3,
        cameraAngle: 'Góc cận cảnh tay (Detail Shot)',
        visualDescription: 'Ngón tay vuốt mượt mà trên màn hình tràn viền 120Hz siêu nhạy, các hiệu ứng đồ họa bay nhảy lung linh.',
        dialogue: `Sở hữu màn hình tần số quét cực cao và chip xử lý trí tuệ nhân tạo thế hệ mới nhất, trải nghiệm vuốt chạm cực kỳ đã tai.`,
        transition: 'Pan Left',
        characterId: character.id,
        status: 'draft',
        imageUrl: 'https://images.unsplash.com/photo-1551645121-d1034da75057?w=600&auto=format&fit=crop&q=80'
      },
      {
        id: `scene-${projectId}-3`,
        projectId,
        sceneNumber: 3,
        timestampStart: '00:06',
        timestampEnd: '00:10',
        duration: 4,
        cameraAngle: 'Góc cao xuống (High Angle)',
        visualDescription: 'Góc bàn làm việc tối giản với chiếc điện thoại đặt cạnh ly cà phê nghi ngút khói, ánh nắng chiều chiếu xiên qua rèm cửa.',
        dialogue: `Với mức giá cực kỳ phải chăng, đây chắc chắn sẽ là kẻ hủy diệt phân khúc tầm trung. Bạn thấy thế nào? Hãy comment bên dưới nhé!`,
        transition: 'Fade Out',
        characterId: character.id,
        status: 'draft',
        imageUrl: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=600&auto=format&fit=crop&q=80'
      }
    ];
  }

  // Generic / default scenes
  return [
    {
      id: `scene-${projectId}-1`,
      projectId,
      sceneNumber: 1,
      timestampStart: '00:00',
      timestampEnd: '00:03',
      duration: 3,
      cameraAngle: 'Góc rộng (Wide Shot)',
      visualDescription: 'Khung cảnh một văn phòng sáng tạo ngập tràn cây xanh, các ý tưởng nghệ thuật treo trên tường và ánh đèn dịu nhẹ.',
      dialogue: `Xin chào! Bạn đã sẵn sàng để cùng tôi khám phá ý tưởng sáng tạo độc đáo ngày hôm nay chưa?`,
      transition: 'Fade In',
      characterId: character.id,
      status: 'draft',
      imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&auto=format&fit=crop&q=80'
    },
    {
      id: `scene-${projectId}-2`,
      projectId,
      sceneNumber: 2,
      timestampStart: '00:03',
      timestampEnd: '00:06',
      duration: 3,
      cameraAngle: 'Góc trung cảnh (Medium Shot)',
      visualDescription: 'Một cốc nước chanh mát lạnh sủi bọt khí lăn tăn đặt bên cạnh chiếc máy tính xách tay đang mở sơ đồ tư duy rực rỡ.',
      dialogue: `Chủ đề "${topic}" của bạn thực sự rất thú vị và mở ra rất nhiều cách tiếp cận mới mẻ.`,
      transition: 'Zoom In',
      characterId: character.id,
      status: 'draft',
      imageUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&auto=format&fit=crop&q=80'
    },
    {
      id: `scene-${projectId}-3`,
      projectId,
      sceneNumber: 3,
      timestampStart: '00:06',
      timestampEnd: '00:10',
      duration: 4,
      cameraAngle: 'Góc cận cảnh (Close-up)',
      visualDescription: 'Hình vẽ minh họa pháo hoa rực rỡ nở rộ trên bầu trời đêm để tượng trưng cho ý tưởng tuyệt vời được hiện thực hóa.',
      dialogue: `Hãy bắt tay vào thực hiện hóa ý tưởng này ngay thôi. Bấm phê duyệt kịch bản này để cùng tạo video nhé!`,
      transition: 'Pan Up',
      characterId: character.id,
      status: 'draft',
      imageUrl: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=600&auto=format&fit=crop&q=80'
    }
  ];
};
