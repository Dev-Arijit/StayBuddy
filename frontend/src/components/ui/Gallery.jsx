import { useState } from "react";
import { ChevronLeft, ChevronRight, Expand } from "lucide-react";
import { Photo } from "../PropertyCard";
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
    <div className="gallery">
      <button
        className="heroPhoto"
        aria-label="Preview photo"
        disabled={!images.length}
        onClick={() => toggle(true)}
      >
        {photo}
        {!!images.length && (
          <span className="row">
            <Expand />
            {index + 1} / {images.length}
          </span>
        )}
      </button>
      {images.length > 1 && (
        <div className="thumbs">
          {images.map((src, i) => (
            <button key={i} aria-pressed={index === i} onClick={() => set(i)}>
              <Photo src={src} width={200} alt={"Select photo " + (i + 1)} />
            </button>
          ))}
        </div>
      )}
      {open && (
        <Modal title={title} wide onClose={() => toggle(false)}>
          <div
            className="preview"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") slide(1);
              if (e.key === "ArrowLeft") slide(-1);
            }}
          >
            {photo}
            {images.length > 1 && (
              <div className="between">
                <button className="icon" aria-label="Previous photo" onClick={() => slide(-1)}>
                  <ChevronLeft />
                </button>
                {index + 1} / {images.length}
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
