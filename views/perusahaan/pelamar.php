<div class="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 border-bottom">
    <h1 class="h2"><i class="bi bi-people text-primary me-2"></i>Daftar Pelamar PKL</h1>
    <div class="text-muted">Proses seleksi siswa pelamar</div>
</div>

<!-- Tabs Filters -->
<?php
$active_tab = $_GET['status'] ?? '';
?>
<div class="card shadow-sm mb-4">
    <div class="card-body p-2 bg-light">
        <ul class="nav nav-pills gap-1">
            <li class="nav-item">
                <a class="nav-link <?php echo ($active_tab === '') ? 'active' : ''; ?>" href="index.php?page=pelamar">
                    Semua Pelamar
                </a>
            </li>
            <li class="nav-item">
                <a class="nav-link <?php echo ($active_tab === 'pending') ? 'active text-dark' : ''; ?>" href="index.php?page=pelamar&status=pending">
                    <span class="badge bg-warning text-dark me-1">Pending</span> Belum Diproses
                </a>
            </li>
            <li class="nav-item">
                <a class="nav-link <?php echo ($active_tab === 'accepted') ? 'active' : ''; ?>" href="index.php?page=pelamar&status=accepted">
                    <span class="badge bg-success me-1">Diterima</span> Lulus Seleksi
                </a>
            </li>
            <li class="nav-item">
                <a class="nav-link <?php echo ($active_tab === 'rejected') ? 'active' : ''; ?>" href="index.php?page=pelamar&status=rejected">
                    <span class="badge bg-danger me-1">Ditolak</span> Tidak Sesuai
                </a>
            </li>
        </ul>
    </div>
</div>

<!-- Applicants List Cards/Table -->
<div class="card shadow-sm">
    <div class="card-header bg-white">
        <span class="fs-5 text-dark fw-bold">Berkas Pelamar Siswa</span>
    </div>
    <div class="card-body p-0">
        <?php if (empty($view_data['pelamar'])): ?>
            <div class="text-center py-5">
                <img src="https://illustrations.popsy.co/blue/customer-support.svg" alt="no applicants" class="img-fluid mb-3" style="max-height: 20vh">
                <h5 class="fw-bold text-dark">Tidak Ada Pelamar</h5>
                <p class="text-muted mx-auto" style="max-width: 400px">Belum ada siswa yang melamar dengan status ini di perusahaan Anda.</p>
            </div>
        <?php else: ?>
            <div class="table-responsive">
                <table class="table table-hover align-middle mb-0">
                    <thead class="table-light">
                        <tr>
                            <th scope="col" class="ps-4">Siswa</th>
                            <th scope="col">Jurusan</th>
                            <th scope="col">Melamar Posisi</th>
                            <th scope="col">Berkas CV</th>
                            <th scope="col">Tanggal Lamar</th>
                            <th scope="col" class="text-center">Status</th>
                            <th scope="col" class="text-end pe-4" style="min-width: 200px">Aksi</th>
                        </tr>
                    </thead>
                    <tbody>
                        <?php foreach ($view_data['pelamar'] as $pel): ?>
                            <tr>
                                <td class="ps-4">
                                    <div class="d-flex align-items-center gap-2">
                                        <?php if (!empty($pel['foto_siswa'])): ?>
                                            <img src="uploads/profile/<?php echo htmlspecialchars($pel['foto_siswa']); ?>" alt="Foto" class="rounded-circle object-fit-cover shadow-sm border border-light" style="width: 36px; height: 36px">
                                        <?php else: ?>
                                            <div class="avatar-circle" style="width: 36px; height: 36px; font-size: 0.9rem">
                                                <?php echo substr($pel['nama_siswa'], 0, 1); ?>
                                            </div>
                                        <?php endif; ?>
                                        <div>
                                            <span class="fw-bold text-dark block"><?php echo htmlspecialchars($pel['nama_siswa']); ?></span>
                                            <small class="text-muted d-block small"><?php echo htmlspecialchars($pel['email_siswa']); ?></small>
                                        </div>
                                    </div>
                                </td>
                                <td><span class="fw-medium text-secondarySmall"><?php echo htmlspecialchars($pel['jurusan']); ?></span></td>
                                <td><span class="fw-bold text-primary"><?php echo htmlspecialchars($pel['judul']); ?></span></td>
                                <td>
                                    <?php if (!empty($pel['cv_file'])): ?>
                                        <a href="uploads/cv/<?php echo htmlspecialchars($pel['cv_file']); ?>" target="_blank" class="btn btn-outline-danger btn-sm d-inline-flex align-items-center gap-1">
                                            <i class="bi bi-file-pdf"></i> Lihat CV
                                        </a>
                                    <?php else: ?>
                                        <span class="text-danger small"><i class="bi bi-exclamation-triangle"></i> Tanpa CV</span>
                                    <?php endif; ?>
                                </td>
                                <td><small class="font-mono"><?php echo date('d M Y, H:i', strtotime($pel['tanggal'])); ?></small></td>
                                <td class="text-center">
                                    <?php if ($pel['status'] === 'pending'): ?>
                                        <span class="badge bg-warning text-dark px-2 py-1">Pending</span>
                                    <?php elseif ($pel['status'] === 'accepted'): ?>
                                        <span class="badge bg-success px-2 py-1">Diterima</span>
                                    <?php else: ?>
                                        <span class="badge bg-danger px-2 py-1">Ditolak</span>
                                    <?php endif; ?>
                                </td>
                                <td class="text-end pe-4">
                                    <?php if ($pel['status'] === 'pending'): ?>
                                        <div class="d-flex justify-content-end gap-2">
                                            <!-- ACC FORM -->
                                            <form action="index.php?action=update_pelamar_status" method="POST" class="d-inline">
                                                <input type="hidden" name="csrf_token" value="<?php echo $_SESSION['csrf_token']; ?>">
                                                <input type="hidden" name="application_id" value="<?php echo $pel['id']; ?>">
                                                <input type="hidden" name="status" value="accepted">
                                                <button type="submit" class="btn btn-success btn-sm fw-medium d-flex align-items-center gap-1" onclick="return confirm('Apakah Anda yakin ingin MENERIMA pelamar ini?')">
                                                    <i class="bi bi-check2"></i> Terima
                                                </button>
                                            </form>
                                            
                                            <!-- REJECT FORM -->
                                            <form action="index.php?action=update_pelamar_status" method="POST" class="d-inline">
                                                <input type="hidden" name="csrf_token" value="<?php echo $_SESSION['csrf_token']; ?>">
                                                <input type="hidden" name="application_id" value="<?php echo $pel['id']; ?>">
                                                <input type="hidden" name="status" value="rejected">
                                                <button type="submit" class="btn btn-outline-danger btn-sm fw-medium d-flex align-items-center gap-1" onclick="return confirm('Apakah Anda yakin ingin MENOLAK pelamar ini?')">
                                                    <i class="bi bi-x"></i> Tolak
                                                </button>
                                            </form>
                                        </div>
                                    <?php else: ?>
                                        <span class="text-secondary small italic font-mono">Keputusan Selesai</span>
                                    <?php endif; ?>
                                </td>
                            </tr>
                        <?php endforeach; ?>
                    </tbody>
                </table>
            </div>
        <?php endif; ?>
    </div>
</div>
