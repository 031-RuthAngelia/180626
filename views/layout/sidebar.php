<?php
$current_page = $page ?? 'dashboard';
$user_role = $_SESSION['user_role'] ?? '';
?>
<nav id="sidebarMenu" class="col-md-3 col-lg-2 d-md-block bg-white sidebar collapse">
    <div class="sidebar-sticky">
        <ul class="nav flex-column mb-auto">
            <!-- GENERAL DASHBOARD -->
            <li class="nav-item">
                <a class="nav-link <?php echo ($current_page === 'dashboard') ? 'active' : ''; ?>" href="index.php?page=dashboard">
                    <i class="bi bi-speedometer2"></i>
                    Dashboard
                </a>
            </li>

            <?php if ($user_role === 'siswa'): ?>
                <!-- SISWA MENU -->
                <li class="nav-item">
                    <a class="nav-link <?php echo ($current_page === 'lowongan' || $current_page === 'lowongan_detail') ? 'active' : ''; ?>" href="index.php?page=lowongan">
                        <i class="bi bi-building"></i>
                        Cari Lowongan
                    </a>
                </li>
                <li class="nav-item">
                    <a class="nav-link <?php echo ($current_page === 'lamaran_saya') ? 'active' : ''; ?>" href="index.php?page=lamaran_saya">
                        <i class="bi bi-file-earmark-text"></i>
                        Lamaran Saya
                    </a>
                </li>
            <?php else: ?>
                <!-- PERUSAHAAN MENU -->
                <li class="nav-item">
                    <a class="nav-link <?php echo ($current_page === 'lowongan_saya' || $current_page === 'lowongan_buat' || $current_page === 'lowongan_edit') ? 'active' : ''; ?>" href="index.php?page=lowongan_saya">
                        <i class="bi bi-folder2-open"></i>
                        Lowongan Saya
                    </a>
                </li>
                <li class="nav-item">
                    <a class="nav-link <?php echo ($current_page === 'pelamar') ? 'active' : ''; ?>" href="index.php?page=pelamar">
                        <i class="bi bi-people"></i>
                        Data Pelamar
                    </a>
                </li>
            <?php endif; ?>

            <li class="nav-item">
                <a class="nav-link <?php echo ($current_page === 'profile') ? 'active' : ''; ?>" href="index.php?page=profile">
                    <i class="bi bi-person-circle"></i>
                    Profil Saya
                </a>
            </li>
        </ul>

        <hr class="mx-3 my-4">
        
        <div class="px-4 py-2 mt-auto d-md-none bg-light rounded text-center mx-2 text-muted">
            <small>Status: <?php echo htmlspecialchars($_SESSION['user_nama']); ?></small>
        </div>
    </div>
</nav>
