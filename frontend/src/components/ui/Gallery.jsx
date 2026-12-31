import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { Photo } from "../PropertyCard";
import { IconButton } from "./Controls";
import Modal from "./Modal";
export default function Gallery({ property: { images = [], title } }) {
  const [index, set] = useState(0),
    [open, toggle] = useState(false);
  function slide(n) {
    set((index + n + images.length) % images.length);
  }
  const photo = (
    <Photo
      key={index}
      src={images[index]}
      alt={title + " photo " + (index + 1)}
      width={1280}
      lazy={false}
    />
  );
  return (
    <div
      className="gallery"
      role="region"
      aria-roledescription="carousel"
      aria-label={title + " photos"}
      onKeyDown={(event) => {
        if (images.length < 2 || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        slide(event.key === "ArrowRight" ? 1 : -1);
      }}
    >
      <button
        className="heroPhoto"
        aria-label={`Preview ${title} photo ${index + 1}`}
        disabled={!images.length}
        onClick={() => toggle(true)}
      >
        {photo}
        {!!images.length && (
          <span className="row" aria-live="polite" aria-atomic="true">
            <Expand />
            {index + 1} / {images.length}
          </span>
        )}
      </button>
      {images.length > 1 && (
        <div className="row galleryStrip">
          <IconButton label="Previous image" onClick={() => slide(-1)}><ChevronLeft /></IconButton>
          <div className="thumbs">
            {images.map((src, i) => (
              <button key={i} aria-label={`Select photo ${i + 1}`} aria-pressed={index === i} onClick={() => set(i)}>
                <Photo src={src} width={200} alt="" />
              </button>
            ))}
          </div>
          <IconButton label="Next image" onClick={() => slide(1)}><ChevronRight /></IconButton>
        </div>
      )}
      {open && (
        <Modal title={title} wide onClose={() => toggle(false)}>
          <div className="preview">
            {photo}
            {images.length > 1 && (
              <div className="between">
                <button className="icon" aria-label="Previous photo" onClick={() => slide(-1)}>
                  <ChevronLeft />
                </button>
                <span role="status">Photo {index + 1} of {images.length}</span>
                <button className="icon" aria-label="Next photo" onClick={() => slide(1)}>
                  <ChevronRight />
                </button>
              </div>
            )}
          </div>
        </Modal>
      )}
    </div>
  );
}
