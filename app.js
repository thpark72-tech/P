document.addEventListener('DOMContentLoaded', () => {
    // DOM Elements
    const fileInput = document.getElementById('file-input');
    const uploadPlaceholder = document.getElementById('upload-placeholder');
    const previewContainer = document.getElementById('preview-container');
    const imagePreview = document.getElementById('image-preview');
    const controlsPanel = document.getElementById('controls-panel');
    const resetBtn = document.getElementById('reset-btn');
    const downloadBtn = document.getElementById('download-btn');

    // Filter Inputs
    const filterInputs = {
        brightness: document.getElementById('brightness'),
        contrast: document.getElementById('contrast'),
        saturation: document.getElementById('saturation'),
        grayscale: document.getElementById('grayscale'),
        sepia: document.getElementById('sepia'),
        blur: document.getElementById('blur'),
        invert: document.getElementById('invert')
    };

    // Filter Display Values
    const filterDisplays = {
        brightness: document.getElementById('brightness-val'),
        contrast: document.getElementById('contrast-val'),
        saturation: document.getElementById('saturation-val'),
        grayscale: document.getElementById('grayscale-val'),
        sepia: document.getElementById('sepia-val'),
        blur: document.getElementById('blur-val'),
        invert: document.getElementById('invert-val')
    };

    // State
    let currentState = {
        filters: {
            brightness: 100,
            contrast: 100,
            saturation: 100,
            grayscale: 0,
            sepia: 0,
            blur: 0,
            invert: 0
        },
        transform: {
            rotate: 0,
            flipX: 1,
            flipY: 1
        },
        fileName: 'edited-image.png'
    };

    const defaultState = JSON.parse(JSON.stringify(currentState));

    // Initialize Event Listeners
    initEvents();

    function initEvents() {
        // File Upload
        fileInput.addEventListener('change', handleFileUpload);
        
        // Drag and Drop
        uploadPlaceholder.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadPlaceholder.classList.add('dragover');
        });
        
        uploadPlaceholder.addEventListener('dragleave', () => {
            uploadPlaceholder.classList.remove('dragover');
        });
        
        uploadPlaceholder.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadPlaceholder.classList.remove('dragover');
            if (e.dataTransfer.files.length) {
                fileInput.files = e.dataTransfer.files;
                handleFileUpload();
            }
        });

        // Filters
        Object.keys(filterInputs).forEach(key => {
            filterInputs[key].addEventListener('input', (e) => {
                currentState.filters[key] = parseFloat(e.target.value);
                updateFilterDisplay(key);
                applyAdjustments();
            });
        });

        // Transforms
        document.getElementById('rotate-left').addEventListener('click', () => applyTransform('rotate', -90));
        document.getElementById('rotate-right').addEventListener('click', () => applyTransform('rotate', 90));
        document.getElementById('flip-x').addEventListener('click', () => applyTransform('flipX'));
        document.getElementById('flip-y').addEventListener('click', () => applyTransform('flipY'));

        // Actions
        resetBtn.addEventListener('click', resetAdjustments);
        downloadBtn.addEventListener('click', downloadImage);
    }

    function handleFileUpload() {
        const file = fileInput.files[0];
        if (!file) return;

        currentState.fileName = file.name.replace(/\.[^/.]+$/, "") + "-edited.png";

        const reader = new FileReader();
        reader.onload = () => {
            imagePreview.src = reader.result;
            
            // UI Updates
            uploadPlaceholder.classList.add('hidden');
            previewContainer.classList.remove('hidden');
            controlsPanel.classList.remove('disabled');
            resetBtn.disabled = false;
            downloadBtn.disabled = false;
            
            resetAdjustments();
        };
        reader.readAsDataURL(file);
    }

    function updateFilterDisplay(key) {
        let unit = '%';
        if (key === 'blur') unit = 'px';
        filterDisplays[key].textContent = `${currentState.filters[key]}${unit}`;
    }

    function applyTransform(type, val) {
        if (type === 'rotate') {
            currentState.transform.rotate += val;
        } else if (type === 'flipX') {
            currentState.transform.flipX *= -1;
        } else if (type === 'flipY') {
            currentState.transform.flipY *= -1;
        }
        applyAdjustments();
    }

    function applyAdjustments() {
        // Build CSS Filter string
        const { brightness, contrast, saturation, grayscale, sepia, blur, invert } = currentState.filters;
        const filterStr = `
            brightness(${brightness}%) 
            contrast(${contrast}%) 
            saturate(${saturation}%) 
            grayscale(${grayscale}%) 
            sepia(${sepia}%) 
            blur(${blur}px) 
            invert(${invert}%)
        `;

        // Build CSS Transform string
        const { rotate, flipX, flipY } = currentState.transform;
        const transformStr = `
            rotate(${rotate}deg) 
            scale(${flipX}, ${flipY})
        `;

        // Apply to preview image
        imagePreview.style.filter = filterStr;
        imagePreview.style.transform = transformStr;
    }

    function resetAdjustments() {
        currentState = JSON.parse(JSON.stringify(defaultState));
        
        // Reset Sliders UI
        Object.keys(filterInputs).forEach(key => {
            filterInputs[key].value = currentState.filters[key];
            updateFilterDisplay(key);
        });

        applyAdjustments();
    }

    function downloadImage() {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        // Determine correct canvas dimensions considering rotation
        const isRotated = (currentState.transform.rotate / 90) % 2 !== 0;
        
        if (isRotated) {
            canvas.width = imagePreview.naturalHeight;
            canvas.height = imagePreview.naturalWidth;
        } else {
            canvas.width = imagePreview.naturalWidth;
            canvas.height = imagePreview.naturalHeight;
        }

        // Apply Canvas Filters
        const { brightness, contrast, saturation, grayscale, sepia, blur, invert } = currentState.filters;
        ctx.filter = `
            brightness(${brightness}%) 
            contrast(${contrast}%) 
            saturate(${saturation}%) 
            grayscale(${grayscale}%) 
            sepia(${sepia}%) 
            blur(${blur}px) 
            invert(${invert}%)
        `;

        // Apply Transformations
        ctx.translate(canvas.width / 2, canvas.height / 2);
        
        if (currentState.transform.rotate !== 0) {
            ctx.rotate(currentState.transform.rotate * Math.PI / 180);
        }
        
        ctx.scale(currentState.transform.flipX, currentState.transform.flipY);
        
        // Draw Image
        ctx.drawImage(
            imagePreview, 
            -imagePreview.naturalWidth / 2, 
            -imagePreview.naturalHeight / 2, 
            imagePreview.naturalWidth, 
            imagePreview.naturalHeight
        );

        // Export and Trigger Download
        const link = document.createElement('a');
        link.download = currentState.fileName;
        link.href = canvas.toDataURL('image/png', 1.0); // Highest quality
        link.click();
    }
});
