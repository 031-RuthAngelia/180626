<div class="d-flex justify-content-between flex-wrap flex-md-nowrap align-items-center pt-3 pb-2 mb-3 border-bottom">
    <h1 class="h2"><i class="bi bi-building text-primary me-2"></i>Cari Tempat PKL</h1>
    <div class="text-muted">Temukan industri magang tepercaya</div>
</div>

<!-- Search & Filtering Box -->
<div class="card shadow-sm mb-4">
    <div class="card-body">
        <form action="index.php" method="GET" class="row g-3">
            <input type="hidden" name="page" value="lowongan">
            
            <div class="col-md-5">
                <label for="keyword" class="form-label small text-secondary fw-medium">Cari Berdasarkan Kata Kunci</label>
                <div class="input-group">
                    <span class="input-group-text bg-white"><i class="bi bi-search text-secondary"></i></span>
                    <input type="text" class="form-control" id="keyword" name="keyword" placeholder="Nama posisi, keterampilan, perusahaan..." value="<?php echo htmlspecialchars($view_data['keyword']); ?>">
                </div>
            </div>
            
            <div class="col-md-4">
                <label for="bidang" class="form-label small text-secondary fw-medium">Bidang / Kategori</label>
                <select class="form-select" id="bidang" name="bidang">
                    <option value="">Semua Bidang</option>
                    <?php foreach ($view_data['bidangList'] as $bid): ?>
                        <option value="<?php echo htmlspecialchars($bid); ?>" <?php echo $view_data['bidang'] === $bid ? 'selected' : ''; ?>>
                            <?php echo htmlspecialchars($bid); ?>
                        </option>
                    <?php endforeach; ?>
                </select>
            </div>
            
            <div class="col-md-3 d-flex align-items-end gap-2">
                <button type="submit" class="btn btn-primary w-100">
                    <i class="bi bi-funnel"></i> Filter
                </button>
                <?php if (!empty($view_data['keyword']) || !empty($view_data['bidang'])): ?>
                    <a href="index.php?page=lowongan" class="btn btn-outline-secondary">
                        Reset
                    </a>
                <?php endif; ?>
            </div>
        </form>
    </div>
</div>

<!-- Job Cards List -->
<?php if (empty($view_data['internships'])): ?>
    <div class="card shadow-sm text-center py-5">
        <div class="card-body">
            <img src="https://illustrations.popsy.co/blue/searching.svg" alt="no results" class="img-fluid mb-3" style="max-height: 20vh">
            <h4 class="fw-bold text-dark mb-1">Pencarian Tidak Ditemukan</h4>
            <p class="text-secondary mx-auto" style="max-width: 450px">Maaf, kami tidak berhasil menemukan lowongan PKL yang cocok dengan kriteria Anda. Coba kata kunci lainnya.</p>
        </div>
    </div>
<?php else: ?>
    <div class="row g-3">
        <?php foreach ($view_data['internships'] as $lowongan): ?>
            <div class="col-md-6 col-lg-4">
                <div class="card h-100 shadow-sm transition hover-shadow">
                    <div class="card-body d-flex flex-column">
                        <div class="d-flex align-items-center justify-content-between mb-3">
                            <span class="badge bg-primary bg-opacity-10 text-primary fw-medium"><?php echo htmlspecialchars($lowongan['bidang']); ?></span>
                            <span class="text-secondary small font-mono"><i class="bi bi-clock me-1"></i><?php echo date('d/M/Y', strtotime($lowongan['created_at'])); ?></span>
                        </div>
                        
                        <h5 class="fw-bold text-dark line-clamp-1 mb-1"><?php echo htmlspecialchars($lowongan['judul']); ?></h5>
                        
                        <div class="d-flex align-items-center gap-2 mb-3">
                            <?php if (!empty($lowongan['logo'])): ?>
                                <img src="uploads/company/<?php echo htmlspecialchars($lowongan['logo']); ?>" alt="logo" class="rounded object-fit-cover" style="width: 24px; height: 24px">
                            <?php else: ?>
                                <div class="avatar-circle" style="width: 24px; height: 24px; font-size: 0.7rem">
                                    <?php echo substr($lowongan['nama_perusahaan'], 0, 1); ?>
                                </div>
                            <?php endif; ?>
                            <span class="text-secondary small fw-medium"><?php echo htmlspecialchars($lowongan['nama_perusahaan']); ?></span>
                        </div>
                        
                        <p class="card-text text-muted small line-clamp-3 mb-4">
                            <?php echo htmlspecialchars(substr(strip_tags($lowongan['deskripsi']), 0, 150)) . (strlen($lowongan['deskripsi']) > 150 ? '...' : ''); ?>
                        </p>
                        
                        <div class="mt-auto pt-3 border-top d-flex justify-content-between align-items-center">
                            <span class="text-dark small"><i class="bi bi-geo-alt text-danger me-1"></i><?php echo htmlspecialchars($lowongan['lokasi']); ?></span>
                            <a href="index.php?page=lowongan_detail&id=<?php echo $lowongan['id']; ?>" class="btn btn-outline-primary btn-sm">
                                Detail Lowongan
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        <?php endforeach; ?>
    </div>
<?php endif; ?>
