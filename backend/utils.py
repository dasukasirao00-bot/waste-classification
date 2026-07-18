import io
import numpy as np
from PIL import Image, UnidentifiedImageError


def preprocess_image(image_file, target_size=(224, 224)):
    try:
        img = Image.open(io.BytesIO(image_file.read())).convert('RGB')
        img = img.resize(target_size)
        img_array = np.array(img, dtype=np.float32) / 255.0
        return img_array, None
    except UnidentifiedImageError:
        return None, 'Invalid image file'
    except Exception as exc:
        return None, str(exc)
