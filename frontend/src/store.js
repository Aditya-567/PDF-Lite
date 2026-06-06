import { create } from "zustand";

/**
 * Global app state managed by Zustand.
 *
 * activeTab       — which main tab is shown
 * activeTool      — which sub-tool in Standard Tools
 * previewFile     — { url, name } of the PDF currently shown in the right-side viewer
 * zoom            — viewer zoom level (1.0 = 100%)
 * currentPage     — page number shown in viewer
 * totalPages      — total pages of the viewed PDF
 */
const useStore = create((set) => ({
  activeTab: "standard",
  activeTool: "merge",

  previewFile: null, // { url: string, name: string }
  zoom: 1.0,
  currentPage: 1,
  totalPages: 0,

  setActiveTab: (tab) => set({ activeTab: tab }),
  setActiveTool: (tool) => set({ activeTool: tool }),

  /** Call with a Blob or File to show it in the viewer */
  openPreview: (fileOrBlob, name) => {
    set((state) => {
      // revoke old object URL to avoid memory leaks
      if (state.previewFile?.url) URL.revokeObjectURL(state.previewFile.url);
      return {
        previewFile: { url: URL.createObjectURL(fileOrBlob), name: name || fileOrBlob.name || "preview.pdf" },
        currentPage: 1,
        totalPages: 0,
        zoom: 1.0,
      };
    });
  },

  closePreview: () =>
    set((state) => {
      if (state.previewFile?.url) URL.revokeObjectURL(state.previewFile.url);
      return { previewFile: null, currentPage: 1, totalPages: 0 };
    }),

  setTotalPages: (n) => set({ totalPages: n }),
  setCurrentPage: (n) => set({ currentPage: n }),
  setZoom: (z) => set({ zoom: Math.min(3, Math.max(0.25, z)) }),
}));

export default useStore;
