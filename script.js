(() => {
    "use strict";

    /* =========================================================
       SUPABASE CONFIGURATION
       ========================================================= */
    const SUPABASE_URL = "https://clhsslhcwzbajdowomyk.supabase.co";
    const SUPABASE_ANON_KEY = "sb_publishable_3DPmeRJmF5o-DjkAhWnzHA_17rtderG";

    const STORAGE_BUCKET = "portfolio-media";
    const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB per file

    const isSupabaseConfigured =
        Boolean(window.supabase) &&
        SUPABASE_URL.startsWith("https://") &&
        !SUPABASE_URL.includes("YOUR_SUPABASE") &&
        !SUPABASE_ANON_KEY.includes("YOUR_SUPABASE");

    const sb = isSupabaseConfigured
        ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
              auth: {
                  persistSession: true,
                  autoRefreshToken: true
              }
          })
        : null;

    /* =========================================================
       0. 3D FLOWING PARTICLE WAVE BACKGROUND ANIMATION
       ========================================================= */
    function initWaveBackground() {
        const canvas = document.getElementById("bg-wave-canvas");
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        let width = 0;
        let height = 0;
        let dpr = 1;
        let cols = 90;
        let rows = 44;
        let time = 0;
        let animationFrameId = null;

        const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

        function resize() {
            width = window.innerWidth;
            height = window.innerHeight;
            dpr = Math.min(window.devicePixelRatio || 1, 2);

            canvas.width = Math.floor(width * dpr);
            canvas.height = Math.floor(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            if (width < 640) {
                cols = 52;
                rows = 30;
            } else if (width < 1100) {
                cols = 74;
                rows = 38;
            } else {
                cols = 96;
                rows = 46;
            }
        }

        function drawFrame() {
            ctx.fillStyle = "#051326";
            ctx.fillRect(0, 0, width, height);

            pointer.x += (pointer.targetX - pointer.x) * 0.04;
            pointer.y += (pointer.targetY - pointer.y) * 0.04;

            const fov = Math.min(width, height) * 0.85;
            const centerX = width * 0.5 + pointer.x * 26;
            const centerY = height * 0.53 + pointer.y * 18;
            const spacingX = (width * 1.45) / cols;
            const spacingZ = 34;

            for (let rz = rows - 1; rz >= 0; rz--) {
                const v = rz / (rows - 1);
                const z = rz * spacingZ + 220;
                const perspective = fov / (fov + z);
                const depthFade = Math.sin(v * Math.PI);

                for (let cx = 0; cx < cols; cx++) {
                    const u = cx / (cols - 1);
                    const xWorld = (cx - (cols - 1) / 2) * spacingX;

                    const wave1 = Math.sin(u * 6.8 + time * 0.95 + Math.cos(v * 3.4 - time * 0.45) * 1.6);
                    const wave2 = Math.cos(u * 3.6 - v * 5.2 + time * 0.65);
                    const ridge = Math.sin((u * 4.5 + v * 4.2) - time * 0.85);
                    const yWorld = (wave1 * 78 + wave2 * 52 + ridge * 36) - 10;

                    const screenX = centerX + xWorld * perspective;
                    const screenY = centerY + (yWorld + (v - 0.48) * 320) * perspective;

                    if (screenX < -10 || screenX > width + 10 || screenY < -10 || screenY > height + 10) {
                        continue;
                    }

                    const crest = Math.max(0, Math.min(1, (140 - yWorld) / 260));
                    const edgeFade = Math.min(1, Math.sin(u * Math.PI) * 1.6);
                    const alpha = (0.14 + crest * 0.78) * (0.35 + depthFade * 0.65) * edgeFade;

                    if (alpha <= 0.02) continue;

                    const r = Math.round(52 + crest * 188);
                    const g = Math.round(88 - crest * 34 + Math.pow(crest, 3) * 50);
                    const b = Math.round(168 + crest * 64);
                    const radius = (0.9 + crest * 1.45) * perspective * 1.25;

                    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
                    ctx.beginPath();
                    ctx.arc(screenX, screenY, radius, 0, Math.PI * 2);
                    ctx.fill();
                }
            }
        }

        function animate() {
            if (!document.hidden) {
                time += 0.014;
                drawFrame();
            }
            animationFrameId = window.requestAnimationFrame(animate);
        }

        window.addEventListener("resize", resize);
        window.addEventListener("mousemove", (event) => {
            pointer.targetX = (event.clientX / Math.max(1, width) - 0.5) * 2;
            pointer.targetY = (event.clientY / Math.max(1, height) - 0.5) * 2;
        });

        resize();
        drawFrame();

        if (!reducedMotion) {
            animationFrameId = window.requestAnimationFrame(animate);
        }

        document.addEventListener("visibilitychange", () => {
            if (reducedMotion) return;
            if (document.hidden && animationFrameId) {
                window.cancelAnimationFrame(animationFrameId);
                animationFrameId = null;
            } else if (!document.hidden && !animationFrameId) {
                animationFrameId = window.requestAnimationFrame(animate);
            }
        });
    }

    /* =========================================================
       1. SHARED UTILITIES
       ========================================================= */
    const toastContainer = document.getElementById("toast-container");

    function showToast(message, variant = "info", duration = 4200) {
        if (!toastContainer) return;
        const toast = document.createElement("div");
        toast.className = `toast ${variant === "success" ? "is-success" : ""}`;
        toast.textContent = message;
        toastContainer.appendChild(toast);

        window.setTimeout(() => {
            toast.remove();
        }, duration);
    }

    function syncBodyScrollLock() {
        const anyOpen = Array.from(document.querySelectorAll(".modal-backdrop")).some((el) => !el.hidden);
        document.body.classList.toggle("modal-open", anyOpen);
    }

    function setButtonLoading(button, isLoading) {
        if (!button) return;
        button.disabled = isLoading;
        button.classList.toggle("is-loading", isLoading);
    }

    /* =========================================================
       2. ANDROID CHROME SOCIAL & GMAIL DEEP-LINK HANDLER
       ========================================================= */
    function initAndroidIntentLinks() {
        const isAndroidChrome =
            /Android/i.test(navigator.userAgent) &&
            /Chrome/i.test(navigator.userAgent) &&
            !/Edg|OPR|SamsungBrowser/i.test(navigator.userAgent);

        if (!isAndroidChrome) return;

        document.querySelectorAll(".social-link[data-android-package]").forEach((link) => {
            link.addEventListener("click", (event) => {
                try {
                    const profileUrl = new URL(link.href);
                    const packageName = link.dataset.androidPackage;
                    const intentUrl =
                        `intent://${profileUrl.host}${profileUrl.pathname}${profileUrl.search}` +
                        `#Intent;scheme=${profileUrl.protocol.slice(0, -1)}` +
                        `;package=${packageName}` +
                        `;S.browser_fallback_url=${encodeURIComponent(profileUrl.href)};end`;

                    event.preventDefault();
                    window.location.href = intentUrl;
                } catch {
                    // Fallback
                }
            });
        });

        document.querySelectorAll(".social-link[data-android-email-app]").forEach((link) => {
            link.addEventListener("click", (event) => {
                try {
                    const parsedMailto = new URL(link.href);
                    const recipient = parsedMailto.pathname;
                    const fallbackUrl = new URL("https://mail.google.com/mail/");
                    fallbackUrl.searchParams.set("view", "cm");
                    fallbackUrl.searchParams.set("fs", "1");
                    fallbackUrl.searchParams.set("to", recipient);

                    event.preventDefault();
                    window.location.href =
                        `intent:${recipient}#Intent;scheme=mailto` +
                        `;package=${link.dataset.androidEmailApp}` +
                        `;S.browser_fallback_url=${encodeURIComponent(fallbackUrl.href)};end`;
                } catch {
                    // Fallback
                }
            });
        });
    }

    /* =========================================================
       3. FALLBACK DEFAULT DATA
       ========================================================= */
    function createFallbackFolders() {
        const schoolItems = [
            { id: "school-1", url: "school-life-1.png", name: "school-life-1.png", caption: "School Life — Photo 1", is_image: true, storage_path: null }
        ];
        for (let i = 2; i <= 23; i++) {
            const num = String(i).padStart(2, "0");
            schoolItems.push({
                id: `school-${i}`,
                url: `school-life-${num}.jpg`,
                name: `school-life-${num}.jpg`,
                caption: `School Life — Photo ${i}`,
                is_image: true,
                storage_path: null
            });
        }
        return [
            { id: "school", name: "School Life Photos", sort_order: 1, items: schoolItems },
            {
                id: "college",
                name: "College Life Photos",
                sort_order: 2,
                items: [
                    { id: "college-1", url: "college-life-01.jpeg", name: "college-life-01.jpeg", caption: "College Life — Photo 1", is_image: true, storage_path: null },
                    { id: "college-2", url: "college-life-02.jpeg", name: "college-life-02.jpeg", caption: "College Life — Photo 2", is_image: true, storage_path: null },
                    { id: "college-3", url: "3.jpg", name: "3.jpg", caption: "College Life — Photo 3", is_image: true, storage_path: null },
                    { id: "college-4", url: "4.jpg", name: "4.jpg", caption: "College Life — Photo 4", is_image: true, storage_path: null }
                ]
            },
            {
                id: "memory",
                name: "Memory",
                sort_order: 3,
                items: [{ id: "memory-1", url: "m1.jpg", name: "m1.jpg", caption: "Memory — Photo 1", is_image: true, storage_path: null }]
            }
        ];
    }

    function createFallbackSiteContent() {
        return {
            about_text:
                "I completed my Higher Secondary education at Jankapur High School (H.S.) in 2024. I am currently pursuing my graduation at Government General Degree College and continuing to learn and grow.",
            contact_desc: "Feel free to connect on social media or send an email directly.",
            facebook: "https://www.facebook.com/profile.php?id=100082419744044",
            instagram: "https://www.instagram.com/sunirmalbaguli/",
            x_url: "https://x.com/sunirmalbaguli",
            youtube: "https://www.youtube.com/@sunirmalbaguli",
            email: "baguli2005@gmail.com"
        };
    }

    /* =========================================================
       4. GLOBAL ADMIN STATE
       ========================================================= */
    let isAdminLoggedIn = false;
    const adminStateListeners = [];

    function onAdminStateChange(callback) {
        adminStateListeners.push(callback);
    }

    function setAdminState(isAdmin) {
        isAdminLoggedIn = Boolean(isAdmin);
        document.body.classList.toggle("is-admin", isAdminLoggedIn);
        adminStateListeners.forEach((fn) => fn(isAdminLoggedIn));
    }

    /* =========================================================
       5. CLOUD FOLDER & FILE MANAGER + LIGHTBOX
       ========================================================= */
    async function initFolderManagerAndLightbox() {
        const tabsContainer = document.getElementById("gallery-tabs");
        const drawer = document.getElementById("gallery-drawer");
        const drawerTitle = document.getElementById("gallery-drawer-title");
        const closeDrawerBtn = document.getElementById("gallery-close-btn");
        const galleryGrid = document.getElementById("gallery-grid");

        const addFileBtn = document.getElementById("admin-add-file-btn");
        const deleteFolderBtn = document.getElementById("admin-delete-folder-btn");
        const fileInput = document.getElementById("admin-file-input");

        const folderModal = document.getElementById("folder-modal");
        const folderCloseBtn = document.getElementById("folder-close-btn");
        const folderForm = document.getElementById("folder-form");
        const folderNameInput = document.getElementById("folder-name-input");
        const folderNameError = document.getElementById("folder-name-error");
        const folderSubmitBtn = document.getElementById("folder-submit-btn");

        const lightbox = document.getElementById("lightbox-modal");
        const lightboxImg = document.getElementById("lightbox-img");
        const lightboxCaption = document.getElementById("lightbox-caption-text");
        const lightboxCounter = document.getElementById("lightbox-counter");
        const lightboxClose = document.getElementById("lightbox-close");
        const lightboxPrev = document.getElementById("lightbox-prev");
        const lightboxNext = document.getElementById("lightbox-next");

        let folders = createFallbackFolders();
        let activeFolderId = null;
        let lightboxItems = [];
        let lightboxIndex = 0;

        async function fetchCloudFolders() {
            if (!sb) return;
            const [foldersRes, filesRes] = await Promise.all([
                sb.from("folders").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: true }),
                sb.from("folder_files").select("*").order("created_at", { ascending: true })
            ]);

            if (foldersRes.error || filesRes.error) {
                console.error("Supabase folder fetch error:", foldersRes.error || filesRes.error);
                return;
            }

            const filesByFolder = new Map();
            (filesRes.data || []).forEach((file) => {
                if (!filesByFolder.has(file.folder_id)) filesByFolder.set(file.folder_id, []);
                filesByFolder.get(file.folder_id).push(file);
            });

            folders = (foldersRes.data || []).map((f) => ({
                ...f,
                items: filesByFolder.get(f.id) || []
            }));
        }

        function getFileExtension(filename) {
            const parts = String(filename || "").split(".");
            return parts.length > 1 ? parts.pop().slice(0, 6).toUpperCase() : "FILE";
        }

        function getActiveFolder() {
            return folders.find((f) => f.id === activeFolderId) || null;
        }

        function closeDrawer() {
            activeFolderId = null;
            drawer.hidden = true;
            renderTabs();
        }

        function openFolder(folderId) {
            if (activeFolderId === folderId) {
                closeDrawer();
                return;
            }
            const folder = folders.find((f) => f.id === folderId);
            if (!folder) return;

            activeFolderId = folderId;
            drawer.hidden = false;
            renderTabs();
            renderDrawer();
        }

        function renderTabs() {
            tabsContainer.innerHTML = "";

            folders.forEach((folder) => {
                const isSelected = folder.id === activeFolderId;
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = `gallery-tab${isSelected ? " is-active" : ""}`;
                btn.setAttribute("role", "tab");
                btn.setAttribute("aria-selected", String(isSelected));

                const labelSpan = document.createElement("span");
                labelSpan.textContent = folder.name;

                const countSpan = document.createElement("span");
                countSpan.className = "tab-count";
                countSpan.textContent = String(folder.items.length);

                btn.append(labelSpan, countSpan);
                btn.addEventListener("click", () => openFolder(folder.id));
                tabsContainer.appendChild(btn);
            });

            const addFolderBtn = document.createElement("button");
            addFolderBtn.type = "button";
            addFolderBtn.className = "gallery-tab gallery-tab-add admin-only";
            addFolderBtn.textContent = "+ Add Folder";
            addFolderBtn.addEventListener("click", openAddFolderModal);
            tabsContainer.appendChild(addFolderBtn);
        }

        function renderDrawer() {
            const folder = getActiveFolder();
            if (!folder) {
                drawer.hidden = true;
                return;
            }

            drawerTitle.textContent = folder.name;
            galleryGrid.innerHTML = "";

            if (!folder.items.length) {
                const empty = document.createElement("div");
                empty.className = "gallery-empty";
                empty.textContent = isAdminLoggedIn
                    ? "This folder is empty. Tap '+ Add File' to upload photos or files."
                    : "No files in this folder yet.";
                galleryGrid.appendChild(empty);
                return;
            }

            const imageItems = folder.items.filter((item) => item.is_image);

            folder.items.forEach((item) => {
                const wrapper = document.createElement("div");
                wrapper.className = "gallery-item";

                if (item.is_image) {
                    const anchor = document.createElement("a");
                    anchor.className = "gallery-photo";
                    anchor.href = item.url;

                    const img = document.createElement("img");
                    img.src = item.url;
                    img.alt = item.caption || item.name || "Photo";
                    img.loading = "lazy";
                    img.decoding = "async";

                    anchor.appendChild(img);
                    anchor.addEventListener("click", (event) => {
                        event.preventDefault();
                        const imgIdx = imageItems.findIndex((imgItem) => imgItem.id === item.id);
                        openLightbox(imageItems, Math.max(0, imgIdx));
                    });
                    wrapper.appendChild(anchor);
                } else {
                    const fileLink = document.createElement("a");
                    fileLink.className = "gallery-file-card";
                    fileLink.href = item.url;
                    fileLink.download = item.name || "file";
                    fileLink.target = "_blank";
                    fileLink.rel = "noopener noreferrer";
                    fileLink.title = `Open / Download ${item.name}`;

                    const extBadge = document.createElement("span");
                    extBadge.className = "file-ext-badge";
                    extBadge.textContent = getFileExtension(item.name);

                    const nameEl = document.createElement("span");
                    nameEl.className = "file-card-name";
                    nameEl.textContent = item.name;

                    fileLink.append(extBadge, nameEl);
                    wrapper.appendChild(fileLink);
                }

                const removeBtn = document.createElement("button");
                removeBtn.type = "button";
                removeBtn.className = "btn-remove-file admin-only";
                removeBtn.innerHTML = "&times;";
                removeBtn.title = "Remove file";
                removeBtn.setAttribute("aria-label", `Remove ${item.name || "file"}`);
                removeBtn.addEventListener("click", async (event) => {
                    event.preventDefault();
                    event.stopPropagation();
                    if (!isAdminLoggedIn || !sb) return;
                    if (!window.confirm(`Remove "${item.caption || item.name}" permanently?`)) return;

                    removeBtn.disabled = true;
                    const { error } = await sb.from("folder_files").delete().eq("id", item.id);
                    if (error) {
                        removeBtn.disabled = false;
                        showToast(`Failed to remove file: ${error.message}`);
                        return;
                    }

                    if (item.storage_path) {
                        await sb.storage.from(STORAGE_BUCKET).remove([item.storage_path]);
                    }

                    folder.items = folder.items.filter((f) => f.id !== item.id);
                    renderTabs();
                    renderDrawer();
                    showToast("File removed globally.", "success");
                });

                wrapper.appendChild(removeBtn);
                galleryGrid.appendChild(wrapper);
            });
        }

        /* --- Add Folder --- */
        function openAddFolderModal() {
            if (!isAdminLoggedIn || !sb) return;
            folderForm.reset();
            folderNameError.textContent = "";
            folderNameInput.classList.remove("is-invalid");
            folderModal.hidden = false;
            syncBodyScrollLock();
            folderNameInput.focus();
        }

        function closeAddFolderModal() {
            folderModal.hidden = true;
            syncBodyScrollLock();
        }

        folderCloseBtn?.addEventListener("click", closeAddFolderModal);
        folderModal?.addEventListener("click", (event) => {
            if (event.target === folderModal) closeAddFolderModal();
        });

        folderForm?.addEventListener("submit", async (event) => {
            event.preventDefault();
            if (!isAdminLoggedIn || !sb) return;

            const name = folderNameInput.value.trim();
            folderNameError.textContent = "";
            folderNameInput.classList.remove("is-invalid");

            if (!name) {
                folderNameError.textContent = "Please enter a folder name.";
                folderNameInput.classList.add("is-invalid");
                return;
            }

            if (folders.some((f) => f.name.toLowerCase() === name.toLowerCase())) {
                folderNameError.textContent = "A folder with this name already exists.";
                folderNameInput.classList.add("is-invalid");
                return;
            }

            const newFolder = {
                id: `folder-${Date.now()}`,
                name,
                sort_order: folders.length + 1
            };

            setButtonLoading(folderSubmitBtn, true);
            const { error } = await sb.from("folders").insert(newFolder);
            setButtonLoading(folderSubmitBtn, false);

            if (error) {
                folderNameError.textContent = error.message;
                return;
            }

            folders.push({ ...newFolder, items: [] });
            closeAddFolderModal();
            activeFolderId = newFolder.id;
            drawer.hidden = false;
            renderTabs();
            renderDrawer();
            showToast(`Folder "${name}" created live!`, "success");
        });

        /* --- Upload Files to Cloud Storage --- */
        addFileBtn?.addEventListener("click", () => {
            if (!isAdminLoggedIn || !sb || !getActiveFolder()) return;
            fileInput.value = "";
            fileInput.click();
        });

        fileInput?.addEventListener("change", async () => {
            if (!isAdminLoggedIn || !sb) return;
            const folder = getActiveFolder();
            const selectedFiles = Array.from(fileInput.files || []);
            if (!folder || !selectedFiles.length) return;

            addFileBtn.disabled = true;
            addFileBtn.textContent = "Uploading...";
            let uploadedCount = 0;

            for (let idx = 0; idx < selectedFiles.length; idx++) {
                const file = selectedFiles[idx];
                if (file.size > MAX_FILE_SIZE_BYTES) {
                    showToast(`Skipped "${file.name}" (max 50MB per file).`);
                    continue;
                }

                const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
                const fileId = `file-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 7)}`;
                const storagePath = `${folder.id}/${fileId}-${safeName}`;

                const { error: uploadErr } = await sb.storage
                    .from(STORAGE_BUCKET)
                    .upload(storagePath, file, {
                        cacheControl: "3600",
                        upsert: false,
                        contentType: file.type || "application/octet-stream"
                    });

                if (uploadErr) {
                    showToast(`Upload failed for "${file.name}": ${uploadErr.message}`);
                    continue;
                }

                const { data: pubData } = sb.storage.from(STORAGE_BUCKET).getPublicUrl(storagePath);
                const isImg = file.type.startsWith("image/") || /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(file.name);

                const newRecord = {
                    id: fileId,
                    folder_id: folder.id,
                    name: file.name,
                    caption: file.name.replace(/\.[^/.]+$/, ""),
                    url: pubData.publicUrl,
                    storage_path: storagePath,
                    is_image: isImg,
                    mime_type: file.type || "application/octet-stream"
                };

                const { error: dbErr } = await sb.from("folder_files").insert(newRecord);
                if (dbErr) {
                    await sb.storage.from(STORAGE_BUCKET).remove([storagePath]);
                    showToast(`Database error for "${file.name}": ${dbErr.message}`);
                    continue;
                }

                folder.items.push(newRecord);
                uploadedCount += 1;
            }

            addFileBtn.disabled = false;
            addFileBtn.textContent = "+ Add File";
            fileInput.value = "";

            if (uploadedCount > 0) {
                renderTabs();
                renderDrawer();
                showToast(`${uploadedCount} file${uploadedCount === 1 ? "" : "s"} uploaded live!`, "success");
            }
        });

        /* --- Delete Folder --- */
        deleteFolderBtn?.addEventListener("click", async () => {
            if (!isAdminLoggedIn || !sb) return;
            const folder = getActiveFolder();
            if (!folder) return;

            if (!window.confirm(`Delete folder "${folder.name}" and all ${folder.items.length} file(s) permanently?`)) {
                return;
            }

            deleteFolderBtn.disabled = true;
            const storagePaths = folder.items.map((item) => item.storage_path).filter(Boolean);
            const { error } = await sb.from("folders").delete().eq("id", folder.id);
            deleteFolderBtn.disabled = false;

            if (error) {
                showToast(`Failed to delete folder: ${error.message}`);
                return;
            }

            if (storagePaths.length) {
                await sb.storage.from(STORAGE_BUCKET).remove(storagePaths);
            }

            folders = folders.filter((f) => f.id !== folder.id);
            activeFolderId = null;
            drawer.hidden = true;
            renderTabs();
            showToast(`Folder "${folder.name}" deleted globally.`, "success");
        });

        closeDrawerBtn?.addEventListener("click", closeDrawer);

        /* --- Lightbox --- */
        function renderLightboxSlide(index) {
            if (!lightboxItems.length) return;
            lightboxIndex = (index + lightboxItems.length) % lightboxItems.length;
            const item = lightboxItems[lightboxIndex];

            lightboxImg.src = item.url;
            lightboxImg.alt = item.caption || item.name || "Gallery photo";
            lightboxCaption.textContent = item.caption || item.name || "";
            lightboxCounter.textContent = `${lightboxIndex + 1} / ${lightboxItems.length}`;
        }

        function openLightbox(items, startIndex) {
            lightboxItems = items;
            renderLightboxSlide(startIndex);
            lightbox.hidden = false;
            syncBodyScrollLock();
            lightboxClose.focus();
        }

        function closeLightbox() {
            lightbox.hidden = true;
            syncBodyScrollLock();
            lightboxImg.removeAttribute("src");
        }

        lightboxClose?.addEventListener("click", closeLightbox);
        lightboxPrev?.addEventListener("click", () => renderLightboxSlide(lightboxIndex - 1));
        lightboxNext?.addEventListener("click", () => renderLightboxSlide(lightboxIndex + 1));
        lightbox?.addEventListener("click", (event) => {
            if (event.target === lightbox) closeLightbox();
        });

        document.addEventListener("keydown", (event) => {
            if (!folderModal.hidden && event.key === "Escape") {
                closeAddFolderModal();
                return;
            }
            if (lightbox.hidden) return;
            if (event.key === "Escape") closeLightbox();
            if (event.key === "ArrowLeft") renderLightboxSlide(lightboxIndex - 1);
            if (event.key === "ArrowRight") renderLightboxSlide(lightboxIndex + 1);
        });

        onAdminStateChange((isAdmin) => {
            if (!isAdmin && !folderModal.hidden) closeAddFolderModal();
            if (!drawer.hidden) renderDrawer();
        });

        await fetchCloudFolders();
        renderTabs();
    }

    /* =========================================================
       6. CLOUD EDITORS FOR ABOUT & CONTACT DETAILS
       ========================================================= */
    async function initContentEditors() {
        const aboutTextEl = document.getElementById("about-text");
        const editAboutBtn = document.getElementById("edit-about-btn");
        const aboutEditForm = document.getElementById("about-edit-form");
        const aboutTextarea = document.getElementById("about-textarea");
        const aboutEditError = document.getElementById("about-edit-error");
        const saveAboutBtn = document.getElementById("save-about-btn");
        const cancelAboutBtn = document.getElementById("cancel-about-btn");

        const contactDescEl = document.getElementById("contact-desc-text");
        const editContactBtn = document.getElementById("edit-contact-btn");
        const contactModal = document.getElementById("contact-modal");
        const contactCloseBtn = document.getElementById("contact-close-btn");
        const contactForm = document.getElementById("contact-form");
        const contactFormError = document.getElementById("contact-form-error");
        const contactSubmitBtn = document.getElementById("contact-submit-btn");

        const inputContactDesc = document.getElementById("edit-contact-desc");
        const inputFacebook = document.getElementById("edit-contact-facebook");
        const inputInstagram = document.getElementById("edit-contact-instagram");
        const inputX = document.getElementById("edit-contact-x");
        const inputYoutube = document.getElementById("edit-contact-youtube");
        const inputEmail = document.getElementById("edit-contact-email");

        const linkFacebook = document.getElementById("link-facebook");
        const linkInstagram = document.getElementById("link-instagram");
        const linkX = document.getElementById("link-x");
        const linkYoutube = document.getElementById("link-youtube");
        const linkEmail = document.getElementById("link-email");

        let siteContent = createFallbackSiteContent();

        async function fetchCloudSiteContent() {
            if (!sb) return;
            const { data, error } = await sb.from("site_content").select("*").eq("id", 1).maybeSingle();
            if (!error && data) {
                siteContent = { ...siteContent, ...data };
            }
        }

        function normalizeUrl(url) {
            const trimmed = url.trim();
            if (!trimmed) return "";
            if (/^https?:\/\//i.test(trimmed)) return trimmed;
            return `https://${trimmed}`;
        }

        function applySocialLink(anchor, url) {
            if (!anchor) return;
            if (url) {
                anchor.href = url;
                anchor.hidden = false;
            } else {
                anchor.hidden = true;
            }
        }

        function renderSiteContent() {
            aboutTextEl.textContent = siteContent.about_text;
            contactDescEl.textContent = siteContent.contact_desc;

            applySocialLink(linkFacebook, siteContent.facebook);
            applySocialLink(linkInstagram, siteContent.instagram);
            applySocialLink(linkX, siteContent.x_url);
            applySocialLink(linkYoutube, siteContent.youtube);

            if (linkEmail) {
                const email = (siteContent.email || "").trim();
                if (email) {
                    linkEmail.href = `mailto:${email}`;
                    linkEmail.setAttribute("aria-label", `Send an email to ${email}`);
                    linkEmail.hidden = false;
                } else {
                    linkEmail.hidden = true;
                }
            }
        }

        function closeAboutEditor() {
            aboutEditForm.hidden = true;
            aboutTextEl.hidden = false;
            aboutEditError.textContent = "";
            aboutTextarea.classList.remove("is-invalid");
            editAboutBtn.hidden = false;
        }

        editAboutBtn?.addEventListener("click", () => {
            if (!isAdminLoggedIn || !sb) return;
            aboutTextarea.value = siteContent.about_text;
            aboutEditError.textContent = "";
            aboutTextarea.classList.remove("is-invalid");
            aboutTextEl.hidden = true;
            editAboutBtn.hidden = true;
            aboutEditForm.hidden = false;
            aboutTextarea.focus();
        });

        cancelAboutBtn?.addEventListener("click", closeAboutEditor);

        aboutEditForm?.addEventListener("submit", async (event) => {
            event.preventDefault();
            if (!isAdminLoggedIn || !sb) return;

            const updatedText = aboutTextarea.value.trim();
            if (!updatedText) {
                aboutEditError.textContent = "About text cannot be empty.";
                aboutTextarea.classList.add("is-invalid");
                return;
            }

            saveAboutBtn.disabled = true;
            saveAboutBtn.textContent = "Saving...";
            const { error } = await sb.from("site_content").upsert({
                id: 1,
                about_text: updatedText,
                contact_desc: siteContent.contact_desc,
                facebook: siteContent.facebook,
                instagram: siteContent.instagram,
                x_url: siteContent.x_url,
                youtube: siteContent.youtube,
                email: siteContent.email,
                updated_at: new Date().toISOString()
            });
            saveAboutBtn.disabled = false;
            saveAboutBtn.textContent = "Save Changes";

            if (error) {
                aboutEditError.textContent = error.message;
                return;
            }

            siteContent.about_text = updatedText;
            renderSiteContent();
            closeAboutEditor();
            showToast("About updated live for everyone!", "success");
        });

        function openContactModal() {
            if (!isAdminLoggedIn || !sb) return;
            inputContactDesc.value = siteContent.contact_desc;
            inputFacebook.value = siteContent.facebook;
            inputInstagram.value = siteContent.instagram;
            inputX.value = siteContent.x_url;
            inputYoutube.value = siteContent.youtube;
            inputEmail.value = siteContent.email;
            contactFormError.hidden = true;

            contactModal.hidden = false;
            syncBodyScrollLock();
            inputContactDesc.focus();
        }

        function closeContactModal() {
            contactModal.hidden = true;
            syncBodyScrollLock();
        }

        editContactBtn?.addEventListener("click", openContactModal);
        contactCloseBtn?.addEventListener("click", closeContactModal);
        contactModal?.addEventListener("click", (event) => {
            if (event.target === contactModal) closeContactModal();
        });

        document.addEventListener("keydown", (event) => {
            if (!contactModal.hidden && event.key === "Escape") closeContactModal();
        });

        contactForm?.addEventListener("submit", async (event) => {
            event.preventDefault();
            if (!isAdminLoggedIn || !sb) return;

            contactFormError.hidden = true;
            const desc = inputContactDesc.value.trim();
            const email = inputEmail.value.trim();

            if (!desc) {
                contactFormError.textContent = "Contact description cannot be empty.";
                contactFormError.hidden = false;
                return;
            }

            if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                contactFormError.textContent = "Please enter a valid email address (or leave blank).";
                contactFormError.hidden = false;
                return;
            }

            const payload = {
                id: 1,
                about_text: siteContent.about_text,
                contact_desc: desc,
                facebook: normalizeUrl(inputFacebook.value),
                instagram: normalizeUrl(inputInstagram.value),
                x_url: normalizeUrl(inputX.value),
                youtube: normalizeUrl(inputYoutube.value),
                email,
                updated_at: new Date().toISOString()
            };

            setButtonLoading(contactSubmitBtn, true);
            const { error } = await sb.from("site_content").upsert(payload);
            setButtonLoading(contactSubmitBtn, false);

            if (error) {
                contactFormError.textContent = error.message;
                contactFormError.hidden = false;
                return;
            }

            siteContent = { ...siteContent, ...payload };
            renderSiteContent();
            closeContactModal();
            showToast("Contact details updated live!", "success");
        });

        onAdminStateChange((isAdmin) => {
            if (!isAdmin) {
                if (!aboutEditForm.hidden) closeAboutEditor();
                if (!contactModal.hidden) closeContactModal();
            }
        });

        await fetchCloudSiteContent();
        renderSiteContent();
    }

    /* =========================================================
       7. SERVER-ENFORCED ADMIN 2FA AUTHENTICATION (SUPABASE MFA)
       ========================================================= */
    async function initTwoFactorAuth() {
        const OTP_LENGTH = 6;

        const openBtn = document.getElementById("auth-open-btn");
        const userPill = document.getElementById("auth-user-pill");
        const userEmailBadge = document.getElementById("auth-user-email");
        const logoutBtn = document.getElementById("auth-logout-btn");

        const modal = document.getElementById("auth-modal");
        const closeBtn = document.getElementById("auth-close-btn");
        const stepDot1 = document.getElementById("step-dot-1");
        const stepDot2 = document.getElementById("step-dot-2");
        const stepLine = document.getElementById("step-line");

        const step1View = document.getElementById("auth-step-1");
        const loginForm = document.getElementById("login-form");
        const emailInput = document.getElementById("login-email");
        const emailError = document.getElementById("login-email-error");
        const passwordInput = document.getElementById("login-password");
        const passwordError = document.getElementById("login-password-error");
        const togglePasswordBtn = document.getElementById("toggle-password-btn");
        const loginBannerError = document.getElementById("login-form-error");
        const loginSubmitBtn = document.getElementById("login-submit-btn");

        const step2View = document.getElementById("auth-step-2");
        const otpBackBtn = document.getElementById("otp-back-btn");
        const otpHeading = document.getElementById("otp-heading");
        const otpSubtitle = document.getElementById("otp-subtitle");
        const mfaSetupBox = document.getElementById("mfa-setup-box");
        const mfaQrImg = document.getElementById("mfa-qr-img");
        const mfaSecretCode = document.getElementById("mfa-secret-code");
        const mfaCopyBtn = document.getElementById("mfa-copy-secret-btn");

        const otpForm = document.getElementById("otp-form");
        const otpInputsContainer = otpForm.querySelector(".otp-inputs");
        const otpDigits = Array.from(otpForm.querySelectorAll(".otp-digit"));
        const otpError = document.getElementById("otp-error");
        const otpVerifyBtn = document.getElementById("otp-verify-btn");

        const successView = document.getElementById("auth-step-success");
        const successEmailEl = document.getElementById("auth-success-email");
        const doneBtn = document.getElementById("auth-done-btn");

        let activeFactorId = null;
        let pendingEmail = "";
        let inStep2 = false;

        function setStep(step) {
            inStep2 = step === 2;
            step1View.hidden = step !== 1;
            step2View.hidden = step !== 2;
            successView.hidden = step !== 3;

            stepDot1.classList.toggle("is-active", step === 1);
            stepDot1.classList.toggle("is-done", step > 1);
            stepLine.classList.toggle("is-active", step >= 2);
            stepDot2.classList.toggle("is-active", step === 2);
            stepDot2.classList.toggle("is-done", step === 3);
        }

        function resetOtpInputs(clearValues = true) {
            otpError.textContent = "";
            otpDigits.forEach((input) => {
                input.classList.remove("is-invalid");
                if (clearValues) input.value = "";
            });
        }

        function shakeOtpInputs() {
            otpInputsContainer.classList.remove("is-shaking");
            void otpInputsContainer.offsetWidth;
            otpInputsContainer.classList.add("is-shaking");
        }

        function updateHeaderSession(isValidAdmin, email = "") {
            setAdminState(isValidAdmin);

            if (isValidAdmin) {
                openBtn.hidden = true;
                userPill.hidden = false;
                userEmailBadge.textContent = "Admin (2FA)";
                if (email) {
                    userEmailBadge.title = email;
                }
            } else {
                openBtn.hidden = false;
                userPill.hidden = true;
                userEmailBadge.textContent = "";
                userEmailBadge.removeAttribute("title");
            }
        }

        function openModal() {
            loginForm.reset();
            emailError.textContent = "";
            passwordError.textContent = "";
            loginBannerError.hidden = true;
            emailInput.classList.remove("is-invalid");
            passwordInput.classList.remove("is-invalid");

            passwordInput.type = "password";
            togglePasswordBtn.textContent = "Show";
            togglePasswordBtn.setAttribute("aria-pressed", "false");
            togglePasswordBtn.setAttribute("aria-label", "Show password");

            mfaSetupBox.hidden = true;
            activeFactorId = null;
            pendingEmail = "";
            resetOtpInputs(true);
            setStep(1);

            if (!sb) {
                loginBannerError.textContent = "Supabase SDK failed to load. Please refresh the page.";
                loginBannerError.hidden = false;
            }

            modal.hidden = false;
            syncBodyScrollLock();
            emailInput.focus();
        }

        async function closeModal() {
            const shouldDropHalfAuth = inStep2 && !isAdminLoggedIn && sb;
            modal.hidden = true;
            inStep2 = false;
            activeFactorId = null;
            pendingEmail = "";
            syncBodyScrollLock();

            if (shouldDropHalfAuth) {
                await sb.auth.signOut();
            }
        }

        openBtn?.addEventListener("click", openModal);
        closeBtn?.addEventListener("click", closeModal);
        doneBtn?.addEventListener("click", closeModal);

        modal?.addEventListener("click", (event) => {
            if (event.target === modal) closeModal();
        });

        document.addEventListener("keydown", (event) => {
            if (!modal.hidden && event.key === "Escape") closeModal();
        });

        togglePasswordBtn?.addEventListener("click", () => {
            const isHidden = passwordInput.type === "password";
            passwordInput.type = isHidden ? "text" : "password";
            togglePasswordBtn.textContent = isHidden ? "Hide" : "Show";
            togglePasswordBtn.setAttribute("aria-pressed", String(isHidden));
            togglePasswordBtn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
        });

        mfaCopyBtn?.addEventListener("click", async () => {
            const secret = mfaSecretCode.textContent.trim();
            if (!secret) return;
            try {
                await navigator.clipboard.writeText(secret);
                mfaCopyBtn.textContent = "Copied!";
                window.setTimeout(() => {
                    mfaCopyBtn.textContent = "Copy Key";
                }, 2000);
            } catch {
                showToast("Please select and copy the key manually.");
            }
        });

        // STEP 1: Verify Email + Password on Supabase Server (No email hardcoded in JS)
        loginForm?.addEventListener("submit", async (event) => {
            event.preventDefault();
            if (!sb) {
                loginBannerError.textContent = "Supabase client is not ready. Please reload the page.";
                loginBannerError.hidden = false;
                return;
            }

            const email = emailInput.value.trim().toLowerCase();
            const password = passwordInput.value;
            let isValid = true;

            emailError.textContent = "";
            passwordError.textContent = "";
            loginBannerError.hidden = true;
            emailInput.classList.remove("is-invalid");
            passwordInput.classList.remove("is-invalid");

            if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                emailError.textContent = "Please enter a valid email address.";
                emailInput.classList.add("is-invalid");
                isValid = false;
            }

            if (!password) {
                passwordError.textContent = "Please enter the admin password.";
                passwordInput.classList.add("is-invalid");
                isValid = false;
            }

            if (!isValid) return;

            setButtonLoading(loginSubmitBtn, true);
            try {
                const { error: signInErr } = await sb.auth.signInWithPassword({ email, password });
                if (signInErr) {
                    throw new Error("Invalid admin email or password.");
                }

                pendingEmail = email;

                const { data: factorsData, error: listErr } = await sb.auth.mfa.listFactors();
                if (listErr) throw listErr;

                const verifiedFactor = (factorsData.totp || []).find((f) => f.status === "verified");

                if (verifiedFactor) {
                    activeFactorId = verifiedFactor.id;
                    mfaSetupBox.hidden = true;
                    otpHeading.textContent = "2FA Verification";
                    otpSubtitle.textContent = "Open Google Authenticator on your phone and enter the 6-digit code.";
                } else {
                    const unverifiedFactors = (factorsData.all || []).filter((f) => f.status === "unverified");
                    for (const uf of unverifiedFactors) {
                        await sb.auth.mfa.unenroll({ factorId: uf.id });
                    }

                    const { data: enrollData, error: enrollErr } = await sb.auth.mfa.enroll({
                        factorType: "totp",
                        friendlyName: "Admin Authenticator",
                        issuer: "Sunirmal Portfolio"
                    });
                    if (enrollErr) throw enrollErr;

                    activeFactorId = enrollData.id;
                    const qr = enrollData.totp.qr_code || "";
                    if (qr.startsWith("data:image/svg+xml;utf-8,") && qr.includes("<svg")) {
                        const rawSvg = qr.slice("data:image/svg+xml;utf-8,".length);
                        mfaQrImg.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(rawSvg)}`;
                    } else if (qr.startsWith("data:")) {
                        mfaQrImg.src = qr;
                    } else {
                        mfaQrImg.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(qr)}`;
                    }

                    mfaSecretCode.textContent = enrollData.totp.secret;
                    mfaSetupBox.hidden = false;
                    otpHeading.textContent = "Set Up 2FA (One-Time)";
                    otpSubtitle.textContent = "Add this account to Google Authenticator, then enter the 6-digit code below.";
                }

                if (modal.hidden) {
                    await sb.auth.signOut();
                    return;
                }

                resetOtpInputs(true);
                setStep(2);
                otpDigits[0].focus();
            } catch (error) {
                loginBannerError.textContent = error.message || "Authentication failed.";
                loginBannerError.hidden = false;
                passwordInput.classList.add("is-invalid");
            } finally {
                setButtonLoading(loginSubmitBtn, false);
            }
        });

        otpBackBtn?.addEventListener("click", async () => {
            if (sb) await sb.auth.signOut();
            activeFactorId = null;
            pendingEmail = "";
            mfaSetupBox.hidden = true;
            resetOtpInputs(true);
            setStep(1);
            emailInput.focus();
        });

        // 6-Digit OTP Input UX
        otpDigits.forEach((input, index) => {
            input.addEventListener("input", () => {
                const clean = input.value.replace(/\D/g, "");
                input.value = clean.slice(-1);
                input.classList.remove("is-invalid");
                otpError.textContent = "";

                if (input.value && index < OTP_LENGTH - 1) {
                    otpDigits[index + 1].focus();
                }
            });

            input.addEventListener("keydown", (event) => {
                if (event.key === "Backspace" && !input.value && index > 0) {
                    otpDigits[index - 1].focus();
                    otpDigits[index - 1].value = "";
                } else if (event.key === "ArrowLeft" && index > 0) {
                    otpDigits[index - 1].focus();
                } else if (event.key === "ArrowRight" && index < OTP_LENGTH - 1) {
                    otpDigits[index + 1].focus();
                }
            });

            input.addEventListener("paste", (event) => {
                event.preventDefault();
                const pasted = (event.clipboardData || window.clipboardData)
                    .getData("text")
                    .replace(/\D/g, "")
                    .slice(0, OTP_LENGTH);

                if (!pasted) return;
                pasted.split("").forEach((char, i) => {
                    if (otpDigits[i]) otpDigits[i].value = char;
                });
                const nextFocus = Math.min(pasted.length, OTP_LENGTH - 1);
                otpDigits[nextFocus].focus();
            });
        });

        // STEP 2: Verify 6-Digit 2FA Code + Confirm Admin on Server
        otpForm?.addEventListener("submit", async (event) => {
            event.preventDefault();
            if (!sb || !activeFactorId) return;

            const enteredCode = otpDigits.map((input) => input.value).join("");
            if (enteredCode.length < OTP_LENGTH) {
                otpError.textContent = "Please enter all 6 digits.";
                otpDigits.forEach((input) => {
                    if (!input.value) input.classList.add("is-invalid");
                });
                shakeOtpInputs();
                return;
            }

            setButtonLoading(otpVerifyBtn, true);
            try {
                const { data: challengeData, error: challengeErr } = await sb.auth.mfa.challenge({
                    factorId: activeFactorId
                });
                if (challengeErr) throw challengeErr;

                const { error: verifyErr } = await sb.auth.mfa.verify({
                    factorId: activeFactorId,
                    challengeId: challengeData.id,
                    code: enteredCode
                });
                if (verifyErr) {
                    throw new Error("Incorrect or expired 2FA code. Please try again.");
                }

                // Server-side verification via Supabase RPC (no email exposed in client code)
                const { data: isAdmin, error: adminErr } = await sb.rpc("is_verified_admin");
                if (adminErr || !isAdmin) {
                    await sb.auth.signOut();
                    throw new Error("Access denied. Unauthorized account.");
                }

                updateHeaderSession(true, pendingEmail);
                successEmailEl.textContent = pendingEmail;
                mfaSetupBox.hidden = true;
                setStep(3);
                showToast("Admin 2FA verified! Cloud editing enabled.", "success");
            } catch (error) {
                otpDigits.forEach((input) => input.classList.add("is-invalid"));
                shakeOtpInputs();
                otpError.textContent = error.message;
            } finally {
                setButtonLoading(otpVerifyBtn, false);
            }
        });

        // Admin Logout
        logoutBtn?.addEventListener("click", async () => {
            if (sb) await sb.auth.signOut();
            updateHeaderSession(false);
            showToast("Admin logged out securely.");
        });

        // Restore ONLY Server-Verified (AAL2) Admin Session on Page Load
        if (sb) {
            const { data: sessionData } = await sb.auth.getSession();
            const user = sessionData?.session?.user;
            if (user) {
                const { data: aalData } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
                const { data: isAdmin } = await sb.rpc("is_verified_admin");
                if (aalData?.currentLevel === "aal2" && isAdmin) {
                    updateHeaderSession(true, user.email || "");
                } else {
                    await sb.auth.signOut();
                    updateHeaderSession(false);
                }
            } else {
                updateHeaderSession(false);
            }
        }
    }

    /* =========================================================
       8. INITIALIZE APPLICATION
       ========================================================= */
    initWaveBackground();
    initAndroidIntentLinks();
    initTwoFactorAuth();
    initFolderManagerAndLightbox();
    initContentEditors();
})();
