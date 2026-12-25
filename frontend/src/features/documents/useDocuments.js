import { useEffect, useState } from "react";
import {
  createDocumentDownloadUrl,
  deleteDocument,
  fetchMyDocuments,
  matchCvWithJdText,
  parseCvDocument,
  updateDocument,
  uploadCvDocument,
  uploadJdDocument,
} from "../../api";
import { dispatchNotice } from "../../utils/notice";
import { getUploadErrorMessage, mapCvRow, mapJdRow } from "./documentMappers";

export function useDocuments(user) {
  const [cvRows, setCvRows] = useState([]);
  const [jdRows, setJdRows] = useState([]);
  const [selectedCvDetail, setSelectedCvDetail] = useState(null);
  const [selectedJdDetail, setSelectedJdDetail] = useState(null);
  const [isLoadingDocuments, setIsLoadingDocuments] = useState(false);
  const [activeOperation, setActiveOperation] = useState("");
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const [deletingDocument, setDeletingDocument] = useState(false);
  const [editDocument, setEditDocument] = useState(null);
  const [savingDocument, setSavingDocument] = useState(false);

  useEffect(() => {
    if (!user?.id) return;

    let cancelled = false;
    const loadDocuments = async () => {
      setIsLoadingDocuments(true);
      try {
        const [cvDocs, jdDocs] = await Promise.all([
          fetchMyDocuments({ documentType: "cv" }),
          fetchMyDocuments({ documentType: "jd" }),
        ]);
        if (cancelled) return;
        setCvRows((cvDocs || []).map(mapCvRow));
        setJdRows((jdDocs || []).map(mapJdRow));
      } catch (error) {
        if (cancelled) return;
        dispatchNotice({
          tone: "warning",
          title: "Chưa thể tải thư viện hồ sơ",
          message: error.message || "Không thể tải danh sách tài liệu của bạn.",
        });
      } finally {
        if (!cancelled) setIsLoadingDocuments(false);
      }
    };

    loadDocuments();
    return () => {
      cancelled = true;
    };
  }, [user?.id]);

  const uploadCv = async (file) => {
    if (!(file instanceof File)) {
      dispatchNotice({ tone: "warning", title: "Chưa chọn tệp CV", message: "Vui lòng chọn tệp CV trước khi tải lên." });
      return false;
    }

    setActiveOperation("Đang tải hồ sơ CV lên hệ thống...");
    try {
      const result = await uploadCvDocument({ file });
      const newRow = mapCvRow(result);
      newRow.updatedAt = "Vừa xong";
      setCvRows((prev) => [newRow, ...prev]);
      dispatchNotice({
        tone: "success",
        title: "Tải lên CV hoàn tất",
        message: "Hồ sơ CV đã được lưu trữ và sẵn sàng để đối chiếu hoặc phỏng vấn.",
      });
      return true;
    } catch (error) {
      dispatchNotice({
        tone: "danger",
        title: "Tải lên CV không thành công",
        message: getUploadErrorMessage(error, "cv", user?.role),
      });
      return false;
    } finally {
      setActiveOperation("");
    }
  };

  const uploadJd = async (input) => {
    const file = input instanceof File ? input : input?.file;
    if (!(file instanceof File)) {
      dispatchNotice({ tone: "warning", title: "Chưa chọn tệp JD", message: "Vui lòng chọn tệp mô tả công việc (JD) để tải lên." });
      return false;
    }

    const fallbackTitle = (file.name || "JD").replace(/\.[^.]+$/, "").trim();
    const title = input instanceof File ? fallbackTitle : input?.title || fallbackTitle;
    const company = input instanceof File ? "" : input?.company || "";
    const summary = input instanceof File ? "" : input?.summary || "";
    setActiveOperation("Đang tải bản mô tả JD lên hệ thống...");
    try {
      const result = await uploadJdDocument({
        file,
        title: title || "JD",
        company,
        summary,
      });
      const newRow = mapJdRow(result);
      newRow.postedAt = "Vừa xong";
      setJdRows((prev) => [newRow, ...prev]);
      dispatchNotice({
        tone: "success",
        title: "Tải lên JD hoàn tất",
        message: "Bản mô tả công việc đã được thêm vào thư viện tuyển dụng.",
      });
      return true;
    } catch (error) {
      dispatchNotice({
        tone: "danger",
        title: "Tải lên JD không thành công",
        message: getUploadErrorMessage(error, "jd", user?.role),
      });
      return false;
    } finally {
      setActiveOperation("");
    }
  };

  const openCvDetail = async (cvId, cvData) => {
    const selected = cvData || cvRows.find((item) => item.id === cvId);
    if (!selected) return;
    setSelectedCvDetail({
      ...selected,
      cvParseStatus: "loading",
      cvParseData: null,
      cvParseError: "",
    });

    const [accessResult, parseResult] = await Promise.allSettled([
      createDocumentDownloadUrl({ documentId: selected.id }),
      parseCvDocument({ documentId: selected.id }),
    ]);

    if (accessResult.status === "fulfilled") {
      const access = accessResult.value;
      setSelectedCvDetail((prev) =>
        prev?.id === selected.id ? { ...prev, cvPdf: access.download_url } : prev,
      );
    } else {
      dispatchNotice({
        tone: "warning",
        title: "Không thể mở tệp CV",
        message: accessResult.reason?.message || "Chưa tạo được liên kết xem tệp CV.",
      });
    }

    if (parseResult.status === "fulfilled") {
      const parsed = parseResult.value;
      setSelectedCvDetail((prev) =>
        prev?.id === selected.id
          ? { ...prev, cvParseStatus: "success", cvParseData: parsed, cvParseError: "" }
          : prev,
      );
      return;
    }

    setSelectedCvDetail((prev) =>
      prev?.id === selected.id
        ? {
            ...prev,
            cvParseStatus: "error",
            cvParseData: null,
            cvParseError: parseResult.reason?.message || "Không thể trích xuất nội dung CV.",
          }
        : prev,
    );
  };

  const openJdDetail = async (jdId) => {
    const selected = jdRows.find((item) => item.id === jdId);
    if (!selected) return;
    setSelectedJdDetail(selected);

    try {
      const access = await createDocumentDownloadUrl({ documentId: selected.id });
      setSelectedJdDetail((prev) =>
        prev?.id === selected.id ? { ...prev, downloadUrl: access.download_url } : prev,
      );
    } catch (error) {
      dispatchNotice({
        tone: "warning",
        title: "Không thể mở tệp JD",
        message: error.message || "Chưa tạo được liên kết xem tệp JD.",
      });
    }
  };

  const requestDeleteCv = (cvId) => {
    const selected = cvRows.find((item) => item.id === cvId);
    if (!selected) return;
    setDeleteConfirm({
      documentId: cvId,
      documentType: "cv",
      documentName: selected.name || selected.fileName || `CV #${cvId}`,
    });
  };

  const requestDeleteJd = (jdId) => {
    const selected = jdRows.find((item) => item.id === jdId);
    if (!selected) return;
    setDeleteConfirm({
      documentId: jdId,
      documentType: "jd",
      documentName: selected.title || selected.fileName || `JD #${jdId}`,
    });
  };

  const editCv = (cv) => {
    setEditDocument({
      documentType: "cv",
      documentId: cv.id,
      fileName: cv.fileName || cv.name || "",
      targetRole: cv.role === "N/A" ? "" : cv.role || "",
    });
  };

  const editJd = (jd) => {
    setEditDocument({
      documentType: "jd",
      documentId: jd.id,
      fileName: jd.fileName || "",
      title: jd.title || "",
      company: jd.company === "N/A" ? "" : jd.company || "",
      summary: jd.summary || "",
    });
  };

  const saveDocumentEdit = async () => {
    if (!editDocument?.documentId) return;

    const isCv = editDocument.documentType === "cv";
    const payload = isCv
      ? { file_name: editDocument.fileName, target_role: editDocument.targetRole }
      : {
          file_name: editDocument.fileName,
          title: editDocument.title,
          company: editDocument.company,
          summary: editDocument.summary,
        };

    setActiveOperation("Đang lưu thay đổi tài liệu...");
    try {
      setSavingDocument(true);
      const updated = await updateDocument({ documentId: editDocument.documentId, payload });
      if (isCv) {
        const mapped = mapCvRow(updated);
        setCvRows((prev) => prev.map((item) => (item.id === mapped.id ? mapped : item)));
      } else {
        const mapped = mapJdRow(updated);
        setJdRows((prev) => prev.map((item) => (item.id === mapped.id ? mapped : item)));
      }
      setEditDocument(null);
      dispatchNotice({
        tone: "success",
        title: "Cập nhật hoàn tất",
        message: "Thông tin tài liệu đã được lưu thành công.",
      });
    } catch (error) {
      dispatchNotice({
        tone: "danger",
        title: "Cập nhật không thành công",
        message: error?.message || "Không thể cập nhật thông tin tài liệu.",
      });
    } finally {
      setSavingDocument(false);
      setActiveOperation("");
    }
  };

  const compareCvJd = async ({ cvDocumentId, jdText }) => {
    try {
      return await matchCvWithJdText({ cvDocumentId, jdText });
    } catch (error) {
      dispatchNotice({
        tone: "danger",
        title: "Đối chiếu CV & JD thất bại",
        message: error?.message || "Không thể chấm điểm độ phù hợp CV & JD.",
      });
      throw error;
    }
  };

  const confirmDelete = async () => {
    if (!deleteConfirm?.documentId) return;
    const { documentId, documentType } = deleteConfirm;

    setActiveOperation(`Đang xóa ${documentType.toUpperCase()}...`);
    try {
      setDeletingDocument(true);
      await deleteDocument({ documentId });

      if (documentType === "cv") {
        setCvRows((prev) => prev.filter((item) => item.id !== documentId));
        setSelectedCvDetail((prev) => (prev?.id === documentId ? null : prev));
      } else {
        setJdRows((prev) => prev.filter((item) => item.id !== documentId));
        setSelectedJdDetail((prev) => (prev?.id === documentId ? null : prev));
      }

      dispatchNotice({
        tone: "success",
        title: `Đã xóa ${documentType.toUpperCase()}`,
        message: `Tài liệu ${documentType.toUpperCase()} đã được gỡ khỏi thư viện.`,
      });
      setDeleteConfirm(null);
    } catch (error) {
      dispatchNotice({
        tone: "danger",
        title: `Không thể xóa ${documentType.toUpperCase()}`,
        message: error.message || `Đã xảy ra lỗi khi xóa ${documentType.toUpperCase()}.`,
      });
    } finally {
      setDeletingDocument(false);
      setActiveOperation("");
    }
  };

  return {
    cvRows,
    jdRows,
    isLoadingDocuments,
    activeOperation,
    selectedCvDetail,
    selectedJdDetail,
    deleteConfirm,
    deletingDocument,
    editDocument,
    savingDocument,
    setSelectedCvDetail,
    setSelectedJdDetail,
    setDeleteConfirm,
    setEditDocument,
    uploadCv,
    uploadJd,
    openCvDetail,
    openJdDetail,
    requestDeleteCv,
    requestDeleteJd,
    editCv,
    editJd,
    saveDocumentEdit,
    compareCvJd,
    confirmDelete,
  };
}
