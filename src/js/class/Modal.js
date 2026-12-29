// Compatibility singleton. Use index.js for a side-effect-free class import.
import Modal from './ModalCore.js';

const modal = typeof document === 'undefined' ? null : new Modal();
if (typeof window !== 'undefined') window.modal = modal;

export { Modal };
export default modal;
