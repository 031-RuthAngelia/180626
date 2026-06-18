<?php
/**
 * PKL Connect Lite - PHP MVC Front Controller
 * Run directly in XAMPP or any standard PHP hosting directory.
 */

// Start session
if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

// Display errors for development (can be disabled in production)
ini_set('display_errors', 1);
ini_set('display_startup_errors', 1);
error_reporting(E_ALL);

// Load Configurations
require_once __DIR__ . '/config/database.php';

// Load Models
require_once __DIR__ . '/models/UserModel.php';
require_once __DIR__ . '/models/CompanyModel.php';
require_once __DIR__ . '/models/InternshipModel.php';
require_once __DIR__ . '/models/ApplicationModel.php';

// Load Controllers
require_once __DIR__ . '/controllers/AuthController.php';
require_once __DIR__ . '/controllers/DashboardController.php';
require_once __DIR__ . '/controllers/ProfileController.php';
require_once __DIR__ . '/controllers/InternshipController.php';
require_once __DIR__ . '/controllers/ApplicationController.php';

// Initialize Database connection
$database = new Database();
$db = $database->getConnection();

// Instantiate Models
$userModel = new UserModel($db);
$companyModel = new CompanyModel($db);
$internshipModel = new InternshipModel($db);
$applicationModel = new ApplicationModel($db);

// Instantiate Controllers
$authController = new AuthController($userModel, $companyModel);
$dashboardController = new DashboardController($internshipModel, $applicationModel, $companyModel);
$profileController = new ProfileController($userModel, $companyModel);
$internshipController = new InternshipController($internshipModel, $companyModel);
$applicationController = new ApplicationController($applicationModel, $userModel, $internshipModel);

// Get current page from route
$page = $_GET['page'] ?? 'dashboard';
$action = $_GET['action'] ?? '';

// Global session helper for old inputs
$old_input = $_SESSION['old_input'] ?? [];
$errors = $_SESSION['errors'] ?? [];
$success_msg = $_SESSION['success_msg'] ?? '';

// Clear transition values in session
unset($_SESSION['old_input']);
unset($_SESSION['errors']);
unset($_SESSION['success_msg']);

// CSRF simple protection helper
if (empty($_SESSION['csrf_token'])) {
    $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
}

function verify_csrf() {
    if (($_SERVER['REQUEST_METHOD'] === 'POST') && (!isset($_POST['csrf_token']) || $_POST['csrf_token'] !== $_SESSION['csrf_token'])) {
        die("CSRF token validation failed.");
    }
}

// -----------------------------------------------------------------
// ACTIONS HANDLING (POST/GET Requests that redirect)
// -----------------------------------------------------------------
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    verify_csrf();

    switch ($action) {
        case 'register_process':
            $authController->register($_POST);
            break;
            
        case 'login_process':
            $authController->login($_POST);
            break;
            
        case 'update_profile_siswa':
            $profileController->updateSiswa($_POST, $_FILES);
            break;
            
        case 'update_profile_perusahaan':
            $profileController->updatePerusahaan($_POST, $_FILES);
            break;

        case 'lowongan_buat':
            $internshipController->create($_POST);
            break;

        case 'lowongan_edit':
            $internshipController->update($_POST);
            break;

        case 'lamar_lowongan':
            $applicationController->apply($_POST);
            break;

        case 'update_pelamar_status':
            $applicationController->updateStatus($_POST);
            break;
    }
}

// Handle GET-based actions
if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'logout') {
    $authController->logout();
}

if ($_SERVER['REQUEST_METHOD'] === 'GET' && $action === 'lowongan_hapus') {
    $internshipController->delete($_GET);
}


// -----------------------------------------------------------------
// PAGE ROUTING & VIEW RENDERING
// -----------------------------------------------------------------

// Guest views (Accessible without login)
$guest_pages = ['login', 'register'];

if (!isset($_SESSION['user_id']) && !in_array($page, $guest_pages)) {
    header("Location: index.php?page=login");
    exit();
}

if (isset($_SESSION['user_id']) && in_array($page, $guest_pages)) {
    header("Location: index.php?page=dashboard");
    exit();
}

// Determine view file path
$view_file = "";
$role = $_SESSION['user_role'] ?? '';
$view_data = [];

switch ($page) {
    case 'login':
        $view_file = __DIR__ . '/views/auth/login.php';
        break;
        
    case 'register':
        $view_file = __DIR__ . '/views/auth/register.php';
        break;

    case 'dashboard':
        $view_data = $dashboardController->index();
        if ($role === 'siswa') {
            $view_file = __DIR__ . '/views/siswa/dashboard.php';
        } else {
            $view_file = __DIR__ . '/views/perusahaan/dashboard.php';
        }
        break;

    case 'profile':
        if ($role === 'siswa') {
            $view_data['user'] = $userModel->findById($_SESSION['user_id']);
            $view_file = __DIR__ . '/views/siswa/profil.php';
        } else {
            $view_data['user'] = $userModel->findById($_SESSION['user_id']);
            $view_data['company'] = $companyModel->findByUserId($_SESSION['user_id']);
            $view_file = __DIR__ . '/views/perusahaan/profil.php';
        }
        break;

    // SISWA PAGES
    case 'lowongan':
        if ($role !== 'siswa') { header("Location: index.php"); exit(); }
        $view_data = $internshipController->list($_GET);
        $view_file = __DIR__ . '/views/siswa/lowongan.php';
        break;

    case 'lowongan_detail':
        if ($role !== 'siswa') { header("Location: index.php"); exit(); }
        $id = $_GET['id'] ?? 0;
        $view_data['lowongan'] = $internshipModel->getById($id);
        if (!$view_data['lowongan']) {
            die("Lowongan tidak ditemukan.");
        }
        $view_data['has_applied'] = $applicationModel->hasApplied($id, $_SESSION['user_id']);
        $view_file = __DIR__ . '/views/siswa/lowongan_detail.php';
        break;

    case 'lamaran_saya':
        if ($role !== 'siswa') { header("Location: index.php"); exit(); }
        $view_data['lamaran'] = $applicationController->myApplications();
        $view_file = __DIR__ . '/views/siswa/lamaran_saya.php';
        break;

    // PERUSAHAAN PAGES
    case 'lowongan_saya':
        if ($role !== 'perusahaan') { header("Location: index.php"); exit(); }
        $view_data['lowongan'] = $internshipController->myPositions();
        $view_file = __DIR__ . '/views/perusahaan/lowongan_saya.php';
        break;

    case 'lowongan_buat':
        if ($role !== 'perusahaan') { header("Location: index.php"); exit(); }
        $view_file = __DIR__ . '/views/perusahaan/lowongan_buat.php';
        break;

    case 'lowongan_edit':
        if ($role !== 'perusahaan') { header("Location: index.php"); exit(); }
        $id = $_GET['id'] ?? 0;
        $view_data['lowongan'] = $internshipModel->getById($id);
        if (!$view_data['lowongan'] || $view_data['lowongan']['company_id'] != $_SESSION['company_id']) {
            die("Akses ditolak atau lowongan tidak ditemukan.");
        }
        $view_file = __DIR__ . '/views/perusahaan/lowongan_edit.php';
        break;

    case 'pelamar':
        if ($role !== 'perusahaan') { header("Location: index.php"); exit(); }
        $view_data['pelamar'] = $applicationController->myApplicants();
        $view_file = __DIR__ . '/views/perusahaan/pelamar.php';
        break;

    default:
        die("Halaman tidak ditemukan.");
}

// Include views
if (in_array($page, $guest_pages)) {
    // Guest views don't have header sidebars
    include $view_file;
} else {
    // Authenticated views include full Bootstrap 5 layout
    include __DIR__ . '/views/layout/header.php';
    include __DIR__ . '/views/layout/sidebar.php';
    echo '<main class="col-md-9 ms-sm-auto col-lg-10 px-md-4 py-4">';
    
    // Global alert notifications
    if (!empty($errors)) {
        echo '<div class="alert alert-danger alert-dismissible fade show" role="alert">';
        echo '<ul class="mb-0">';
        foreach ($errors as $error) {
            echo '<li>' . htmlspecialchars($error) . '</li>';
        }
        echo '</ul>';
        echo '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>';
        echo '</div>';
    }
    
    if (!empty($success_msg)) {
        echo '<div class="alert alert-success alert-dismissible fade show" role="alert">';
        echo htmlspecialchars($success_msg);
        echo '<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button>';
        echo '</div>';
    }

    include $view_file;
    echo '</main>';
    include __DIR__ . '/views/layout/footer.php';
}
?>
