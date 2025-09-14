// Debug script để kiểm tra avatar response
// Thêm vào cuối file UserInformation.tsx để debug

const debugAvatarResponse = () => {
  getUserProfile().then(res => {
    if (res.success && res.data) {
      console.log("Full API Response:", res.data);
      console.log("Avatar field:", res.data.avatar);
      console.log("Avatar_url field:", (res.data as any).avatar_url);
      console.log("All response keys:", Object.keys(res.data));
    }
  });
};

// Gọi function này trong console để debug:
// debugAvatarResponse();
