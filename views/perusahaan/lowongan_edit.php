<?php
$lowongan = $view_data['lowongan'];
?>
<div class="pt-3 pb-2 mb-3 border-bottom">
    <nav aria-label="breadcrumb">
        <ol class="breadcrumb">
            <li class="breadcrumb-item"><a href="index.php?page=lowongan_saya" class="text-decoration-none">Lowongan Saya</a></li>
            <li class="breadcrumb-item active" aria-current="page">Edit Lowongan</li>
        </ol>
    </nav>
</div>

<div class="card shadow-sm max-w-4xl mx-auto">
    <div class="card-header bg-white p-3">
        <h4 class="fw-bold mb-0 text-dark"><i class="bi bi-pencil-square text-primary me-2"></i>Edit Informasi Lowongan</h4>
    </div>
    <div class="card-body p-4">
        <form action="index.php?action=lowongan_edit" method="POST">
            <input type="hidden" name="csrf_token" value="<?php echo $_SESSION['csrf_token']; ?>">
            <input type="hidden" name="id" value="<?php echo $lowongan['id']; ?>">

            <div class="row g-3">
                <div class="col-md-6">
                    <label for="judul" class="form-label text-secondary small fw-semibold">Judul Lowongan / Posisi Magang</label>
                    <input type="text" class="form-control" id="judul" name="judul" required placeholder="Web Developer Intern" value="<?php echo htmlspecialchars($lowongan['judul']); ?>">
                </div>

                <div class="col-md-6">
                    <label for="bidang" class="form-label text-secondary small fw-semibold">Bidang / Kategori Kerja</label>
                    <select class="form-select" id="bidang" name="bidang" required>
                        <option value="">Pilih Bidang...</option>
                        <option value="IT / Software" <?php echo ($lowongan['bidang'] === 'IT / Software') ? 'selected' : ''; ?>>IT / Software</option>
                        <option value="Design & Kreatif" <?php echo ($lowongan['bidang'] === 'Design & Kreatif') ? 'selected' : ''; ?>>Design & Kreatif</option>
                        <option value="Administrasi / Kantor" <?php echo ($lowongan['bidang'] === 'Administrasi / Kantor') ? 'selected' : ''; ?>>Administrasi / Kantor</option>
                        <option value="Perekonomian / Akuntansi" <?php echo ($lowongan['bidang'] === 'Perekonomian / Akuntansi') ? 'selected' : ''; ?>>Perekonomian / Akuntansi</option>
                        <option value="Teknik & Otomotif" <?php echo ($lowongan['bidang'] === 'Teknik & Otomotif') ? 'selected' : ''; ?>>Teknik & Otomotif</option>
                        <option value="Lainnya" <?php echo ($lowongan['bidang'] === 'Lainnya') ? 'selected' : ''; ?>>Lainnya</option>
                    </select>
                </div>

                <div class="col-12">
                    <label for="lokasi" class="form-label text-secondary small fw-semibold">Lokasi Pekerjaan (Kota / Hybrid / Remote)</label>
                    <input type="text" class="form-control" id="lokasi" name="lokasi" required placeholder="Bandung, Jawa Barat (On-site / Hybrid)" value="<?php echo htmlspecialchars($lowongan['lokasi']); ?>">
                </div>

                <div class="col-12">
                    <label for="deskripsi" class="form-label text-secondary small fw-semibold">Deskripsi Lowongan & Persyaratan Mandat</label>
                    <textarea class="form-control" id="deskripsi" name="deskripsi" rows="8" required placeholder="Sebutkan deskripsi tugas, syarat kualifikasi, dll..."><?php echo htmlspecialchars($lowongan['deskripsi']); ?></textarea>
                </div>
            </div>

            <div class="mt-4 pt-3 border-top text-end gap-2 d-flex justify-content-end">
                <a href="index.php?page=lowongan_saya" class="btn btn-outline-secondary px-4 fw-medium">Batal</a>
                <button type="submit" class="btn btn-primary px-4 fw-medium">
                    <i class="bi bi-save me-1"></i> Simpan Perubahan
                </button>
            </div>
        </form>
    </div>
</div>
