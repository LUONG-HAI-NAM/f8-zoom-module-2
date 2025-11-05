// Chức năng modal xác thực
document.addEventListener("DOMContentLoaded", function () {
    // Lấy phần tử DOM
    const signupBtn = document.querySelector(".signup-btn");
    const loginBtn = document.querySelector(".login-btn");
    const authModal = document.getElementById("authModal");
    const modalClose = document.getElementById("modalClose");
    const signupForm = document.getElementById("signupForm");
    const loginForm = document.getElementById("loginForm");
    const showLoginBtn = document.getElementById("showLogin");
    const showSignupBtn = document.getElementById("showSignup");

    // Hàm hiển thị form đăng ký
    function showSignupForm() {
        signupForm.style.display = "block";
        loginForm.style.display = "none";
    }

    // Hàm hiển thị form đăng nhập
    function showLoginForm() {
        signupForm.style.display = "none";
        loginForm.style.display = "block";
    }

    // Hàm mở modal
    function openModal() {
        authModal.classList.add("show");
    document.body.style.overflow = "hidden"; // Ngăn cuộn nền
    }

    // Mở modal với form Đăng ký khi click nút Sign up
    signupBtn.addEventListener("click", function () {
        showSignupForm();
        openModal();
    });

    // Mở modal với form Đăng nhập khi click nút Log in
    loginBtn.addEventListener("click", function () {
        showLoginForm();
        openModal();
    });

    // Hàm đóng modal
    function closeModal() {
        authModal.classList.remove("show");
    document.body.style.overflow = "auto"; // Phục hồi cuộn
    }

    // Đóng modal khi click nút đóng
    modalClose.addEventListener("click", closeModal);

    // Đóng modal khi click ra ngoài vùng modal (overlay)
    authModal.addEventListener("click", function (e) {
        if (e.target === authModal) {
            closeModal();
        }
    });

    // Đóng modal khi nhấn phím Escape
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && authModal.classList.contains("show")) {
            closeModal();
        }
    });

    // Chuyển sang form Đăng nhập
    showLoginBtn.addEventListener("click", function () {
        showLoginForm();
    });

    // Chuyển sang form Đăng ký
    showSignupBtn.addEventListener("click", function () {
        showSignupForm();
    });
});

// Chức năng menu người dùng (dropdown)
document.addEventListener("DOMContentLoaded", function () {
    const userAvatar = document.getElementById("userAvatar");
    const userDropdown = document.getElementById("userDropdown");
    const logoutBtn = document.getElementById("logoutBtn");

    // Bật/tắt dropdown khi click avatar
    userAvatar.addEventListener("click", function (e) {
        e.stopPropagation();
        userDropdown.classList.toggle("show");
    });

    // Đóng dropdown khi click ra ngoài
    document.addEventListener("click", function (e) {
        if (
            !userAvatar.contains(e.target) &&
            !userDropdown.contains(e.target)
        ) {
            userDropdown.classList.remove("show");
        }
    });

    // Đóng dropdown khi nhấn Escape
    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && userDropdown.classList.contains("show")) {
            userDropdown.classList.remove("show");
        }
    });

    // Xử lý khi click nút đăng xuất
    logoutBtn.addEventListener("click", function () {
    // Đóng dropdown trước
        userDropdown.classList.remove("show");

    console.log("Logout clicked");
    // TODO: Chưa có logic đăng xuất, triển khai ở đây nếu cần
    });
});

// Các chức năng khác
document.addEventListener("DOMContentLoaded", function () {
    // TODO: Triển khai các chức năng khác ở đây
});
