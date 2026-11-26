"use client";
import { DndContext, PointerSensor, TouchSensor, KeyboardSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, rectSortingStrategy, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import Image from "next/image";
import { useRef, useState } from "react";
import { CloseIcon, GripIcon, UploadIcon } from "@/components/icons";
import { uploadImage } from "@/lib/upload";

export type EditableImage = { key: string; url: string | null; color: string | null; preview?: string; error?: string };

export function ImageUploader({
  images,
  colors,
  onChange,
}: {
  images: EditableImage[];
  colors: string[];
  onChange: (updater: (prev: EditableImage[]) => EditableImage[]) => void;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  const addFiles = (files: FileList | File[]) => {
    const list = [...files].filter((f) => f.type.startsWith("image/"));
    const pending = list.map((f) => ({ key: crypto.randomUUID(), url: null, color: null, preview: URL.createObjectURL(f) }));
    onChange((prev) => [...prev, ...pending]);
    list.forEach((file, i) => {
      const key = pending[i].key;
      uploadImage(file)
        .then((url) => onChange((prev) => prev.map((img) => (img.key === key ? { ...img, url } : img))))
        .catch((e: Error) => onChange((prev) => prev.map((img) => (img.key === key ? { ...img, error: e.message } : img))));
    });
  };

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return;
    onChange((prev) => {
      const from = prev.findIndex((i) => i.key === active.id);
      const to = prev.findIndex((i) => i.key === over.id);
      return arrayMove(prev, from, to);
    });
  };

  return (
    <div>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={images.map((i) => i.key)} strategy={rectSortingStrategy}>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {images.map((img, i) => (
              <SortableImage
                key={img.key}
                img={img}
                index={i}
                colors={colors}
                onColor={(color) => onChange((prev) => prev.map((x) => (x.key === img.key ? { ...x, color } : x)))}
                onRemove={() => onChange((prev) => prev.filter((x) => x.key !== img.key))}
              />
            ))}
            <button
              type="button"
              onClick={() => input.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragOver(false);
                if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
              }}
              className={`flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-[var(--radius)] border-2 border-dashed p-3 text-center text-sm transition-colors ${
                dragOver ? "border-primary bg-primary/10 text-primary" : "border-border text-muted hover:border-primary hover:text-primary"
              }`}
            >
              <UploadIcon className="size-7" />
              <span className="font-semibold">Adicionar fotos</span>
              <span className="text-xs text-subtle">Arraste aqui ou toque para escolher</span>
            </button>
          </div>
        </SortableContext>
      </DndContext>
      <input
        ref={input}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(e) => {
          if (e.target.files) addFiles(e.target.files);
          e.target.value = "";
        }}
      />
      <p className="mt-3 text-xs text-subtle">
        Dica: segure em &quot;Mover&quot; e arraste para trocar a ordem. Se o produto tem cores, escolha embaixo de cada foto a cor que ela mostra. As fotos são reduzidas automaticamente antes de enviar.
      </p>
    </div>
  );
}

function SortableImage({
  img,
  index,
  colors,
  onColor,
  onRemove,
}: {
  img: EditableImage;
  index: number;
  colors: string[];
  onColor: (c: string | null) => void;
  onRemove: () => void;
}) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({ id: img.key });
  const src = img.url ?? img.preview;

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`relative overflow-hidden rounded-[var(--radius)] border bg-surface ${isDragging ? "z-10 border-primary shadow-2xl" : "border-border"}`}
    >
      <div className="relative aspect-[4/5]">
        {src && (img.url ? <Image src={src} alt="" fill sizes="240px" className="object-cover" /> : <LocalPreview src={src} />)}
        {!img.url && !img.error && (
          <div className="absolute inset-0 grid place-items-center text-xs font-semibold uppercase tracking-wider text-text">Enviando...</div>
        )}
        {img.error && <div className="absolute inset-0 grid place-items-center bg-black/70 p-3 text-center text-xs text-danger">Falhou: {img.error}</div>}
        {index === 0 && <span className="absolute left-2 top-2 rounded-[var(--radius-sm)] bg-primary px-1.5 py-0.5 text-xs font-bold uppercase text-on-primary">Capa</span>}
        <button
          ref={setActivatorNodeRef}
          type="button"
          {...attributes}
          {...listeners}
          className="absolute bottom-2 left-2 flex h-9 cursor-grab touch-none items-center gap-1 rounded-[var(--radius)] bg-background/90 px-2 text-xs font-semibold text-text active:cursor-grabbing"
          aria-label="Arrastar para mudar a ordem"
          title="Segure e arraste para mudar a ordem das fotos"
        >
          <GripIcon className="size-4" /> Mover
        </button>
        <button
          type="button"
          onClick={onRemove}
          className="absolute right-2 top-2 flex h-8 items-center gap-1 rounded-[var(--radius)] bg-background/90 px-2 text-xs font-semibold text-text hover:text-danger"
          aria-label="Remover foto"
          title="Tirar esta foto do produto"
        >
          <CloseIcon className="size-3.5" /> Remover
        </button>
      </div>
      {colors.length > 0 && (
        <select
          value={img.color ?? ""}
          onChange={(e) => onColor(e.target.value || null)}
          className="w-full border-t border-border bg-background px-2 py-2 text-xs text-muted focus:outline-none"
          aria-label="Cor desta foto"
          title="Quando o cliente escolher esta cor, esta foto aparece primeiro"
        >
          <option value="">Foto vale para todas as cores</option>
          {colors.map((c) => (
            <option key={c} value={c}>{c}</option>
          ))}
        </select>
      )}
    </div>
  );
}

/** Prévia local (blob:) enquanto a foto sobe; o next/image não otimiza blob. */
function LocalPreview({ src }: { src: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt="" className="absolute inset-0 size-full object-cover opacity-50" />;
}
