import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Card,
  Tabs,
  Table,
  Typography,
  Tag,
  Button,
  Space,
  Row,
  Col,
  Image,
  Select,
  Input,
  Checkbox,
  Switch,
  Modal,
  Form,
  DatePicker,
  Upload,
  Popconfirm,
  Badge,
  Spin,
  Empty,
  Tooltip,
  Divider,
  Alert,
  message,
  notification,
} from 'antd';
import {
  ExperimentOutlined,
  FileImageOutlined,
  PlusOutlined,
  DeleteOutlined,
  EyeOutlined,
  UploadOutlined,
  SearchOutlined,
  ReloadOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ExclamationCircleOutlined,
  PictureOutlined,
  CalendarOutlined,
  UserOutlined,
  FilterOutlined,
} from '@ant-design/icons';
import dayjs from 'dayjs';
import clinicalService from '../../services/clinicalService';
import medicalRecordService from '../../services/medicalRecordService';
import profileService from '../../services/profileService';
import { useAuth } from '../../context/AuthContext';
import { formatDate } from '../../utils/formatters';

const { Title, Text, Paragraph } = Typography;
const { Option } = Select;
const { TextArea } = Input;

// Thư viện mẫu xét nghiệm phổ biến để gợi ý nhanh cho bác sĩ
const PRESET_LAB_TESTS = [
  { name: 'Đường Huyết Đói (Glucose)', category: 'Sinh Hóa Máu', unit: 'mmol/L', range: '3.9 - 6.4' },
  { name: 'HbA1c (Đường Huyết 3 Tháng)', category: 'Sinh Hóa Máu', unit: '%', range: '4.0 - 5.6' },
  { name: 'Men Gan (ALT / GPT)', category: 'Sinh Hóa Máu', unit: 'U/L', range: '0 - 35' },
  { name: 'Men Gan (AST / GOT)', category: 'Sinh Hóa Máu', unit: 'U/L', range: '0 - 35' },
  { name: 'Ure Máu', category: 'Sinh Hóa Máu', unit: 'mmol/L', range: '2.5 - 7.5' },
  { name: 'Creatinin Huyết Thanh', category: 'Sinh Hóa Máu', unit: 'µmol/L', range: '53 - 106' },
  { name: 'Cholesterol Toàn Phần', category: 'Sinh Hóa Máu', unit: 'mmol/L', range: '3.6 - 5.2' },
  { name: 'Triglycerid', category: 'Sinh Hóa Máu', unit: 'mmol/L', range: '0.46 - 1.88' },
  { name: 'Acid Uric Máu', category: 'Sinh Hóa Máu', unit: 'µmol/L', range: '200 - 420' },
  { name: 'Tổng Phân Tích Tế Bào Máu (CBC)', category: 'Huyết Học', unit: 'Chỉ số', range: 'Bình thường' },
  { name: 'Số Lượng Bạch Cầu (WBC)', category: 'Huyết Học', unit: 'G/L', range: '4.0 - 10.0' },
  { name: 'Số Lượng Hồng Cầu (RBC)', category: 'Huyết Học', unit: 'T/L', range: '3.8 - 5.3' },
  { name: 'Hemoglobin (Hb)', category: 'Huyết Học', unit: 'g/L', range: '120 - 160' },
  { name: 'Tiểu Cầu (PLT)', category: 'Huyết Học', unit: 'G/L', range: '150 - 450' },
  { name: 'Tổng Phân Tích Nước Tiểu (10 Thông Số)', category: 'Nước Tiểu', unit: 'Chỉ số', range: 'Âm tính' },
  { name: 'Điện Giải Đồ (Na+, K+, Cl-)', category: 'Sinh Hóa Máu', unit: 'mmol/L', range: 'Chuẩn' },
];

// Thư viện ảnh mẫu y khoa chuẩn để bác sĩ chọn nhanh nếu không có file sẵn
const SAMPLE_MEDICAL_IMAGES = [
  {
    title: 'Phim X-quang Ngực Thẳng (Chest PA)',
    modality: 'X-QUANG',
    region: 'Ngực thẳng (Chest PA)',
    url: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=800&q=80',
    findings: 'Phế trường 2 bên sáng đều, không thấy thâm nhiễm hay đông đặc nhu mô phổi. Chỉ số tim/lồng ngực trong giới hạn bình thường (< 0.50). Vòm hoành hai bên nhẵn, góc sườn hoành sáng nhọn.',
    conclusion: 'Hình ảnh X-quang tim phổi hiện tại chưa phát hiện bất thường cấp tính.',
  },
  {
    title: 'Siêu Âm Ổ Bụng Tổng Quát (Abdominal US)',
    modality: 'SIÊU ÂM',
    region: 'Ổ bụng tổng quát',
    url: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=800&q=80',
    findings: 'Gan kích thước không to, cấu trúc nhu mô đồng nhất, bờ đều. Túi mật thành mỏng, lòng không sỏi. Thận 2 bên kích thước và phân biệt tủy vỏ rõ, không ứ nước.',
    conclusion: 'Hình ảnh siêu âm các tạng ổ bụng trong giới hạn bình thường.',
  },
  {
    title: 'Điện Tâm Đồ 12 Chuyển Đạo (12-Lead ECG)',
    modality: 'ĐIỆN TÂM ĐỒ (ECG)',
    region: 'Tim mạch',
    url: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=800&q=80',
    findings: 'Nhịp xoang đều, tần số 75 chu kỳ/phút. Trục điện tim trung gian. Sóng P, khoảng PR 0.16s, phức bộ QRS thanh mảnh 0.08s, không có đoạn ST chênh lệch bệnh lý.',
    conclusion: 'Điện tâm đồ nhịp xoang bình thường.',
  },
  {
    title: 'Chụp Cắt Lớp Vi Tính Sọ Não (Brain CT)',
    modality: 'CT SCAN',
    region: 'Sọ não không tiêm thuốc cản quang',
    url: 'https://images.unsplash.com/photo-1530497610245-94d3c16cda28?auto=format&fit=crop&w=800&q=80',
    findings: 'Hệ thống não thất và rãnh cuộn não phù hợp lứa tuổi. Không thấy ổ giảm hoặc tăng tỷ trọng bất thường nhu mô não. Đường giữa cân đối, xương sọ nguyên vẹn.',
    conclusion: 'Chưa thấy tổn thương choán chỗ hay xuất huyết nội sọ cấp tính.',
  },
];

export const DoctorClinicalPage = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('lab');
  const [loading, setLoading] = useState(false);
  const [records, setRecords] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [labTests, setLabTests] = useState([]);
  const [imagings, setImagings] = useState([]);

  // Lọc tìm kiếm
  const [filterRecordId, setFilterRecordId] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('ALL');
  const [filterModality, setFilterModality] = useState('ALL');
  const [filterAbnormalOnly, setFilterAbnormalOnly] = useState(false);

  // Modal Xét Nghiệm
  const [labModalVisible, setLabModalVisible] = useState(false);
  const [labForm] = Form.useForm();
  const [submittingLab, setSubmittingLab] = useState(false);

  // Modal Chẩn Đoán Hình Ảnh
  const [imagingModalVisible, setImagingModalVisible] = useState(false);
  const [imagingForm] = Form.useForm();
  const [submittingImaging, setSubmittingImaging] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState('');

  // Kênh Real-time BroadcastChannel đồng bộ tức thì với màn hình Bệnh nhân
  const broadcastSync = useCallback(() => {
    try {
      try {
        localStorage.setItem('phr_clinical_sync_timestamp', Date.now().toString());
      } catch (ignored) {}
      const channel = new BroadcastChannel('phr_clinical_sync');
      channel.postMessage({
        type: 'CLINICAL_UPDATED',
        timestamp: Date.now(),
        byDoctor: user?.fullName || 'Bác sĩ',
      });
      channel.close();
    } catch (e) {
      console.warn('BroadcastChannel error:', e);
    }
  }, [user]);

  // Nạp dữ liệu bệnh án và toàn bộ kết quả xét nghiệm / CĐHA
  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [recRes, profRes] = await Promise.allSettled([
        medicalRecordService.getMyRecords({ size: 100 }).catch(() => medicalRecordService.getRecords({ size: 100 })),
        profileService.getProfiles(),
      ]);

      const recList = recRes.status === 'fulfilled' && recRes.value?.data
        ? (Array.isArray(recRes.value.data) ? recRes.value.data : (recRes.value.data.content || []))
        : [];
      const profList = profRes.status === 'fulfilled' && profRes.value?.data ? profRes.value.data : [];

      setRecords(recList);
      setProfiles(profList);

      const allLabs = [];
      const allImgs = [];

      // Nạp kết quả cho từng bệnh án
      for (const rec of recList) {
        const prof = profList.find((p) => p.id === rec.profileId);
        const patientName = rec.profileFullName || prof?.fullName || rec.patientName || 'Bệnh nhân';
        const recordCode = rec.medicalRecordCode || `#BA-${rec.id}`;

        try {
          const [labRes, imgRes] = await Promise.allSettled([
            clinicalService.getLabTestsByRecord(rec.id),
            clinicalService.getImagingByRecord(rec.id),
          ]);

          if (labRes.status === 'fulfilled' && Array.isArray(labRes.value?.data)) {
            labRes.value.data.forEach((item) => {
              allLabs.push({
                ...item,
                recordId: rec.id,
                recordCode,
                patientName,
                diagnosis: rec.primaryDiagnosis || rec.admissionDiagnosis || 'Khám tổng quát',
                department: rec.departmentName || rec.department || 'Đa khoa',
              });
            });
          }

          if (imgRes.status === 'fulfilled' && Array.isArray(imgRes.value?.data)) {
            imgRes.value.data.forEach((item) => {
              allImgs.push({
                ...item,
                recordId: rec.id,
                recordCode,
                patientName,
                diagnosis: rec.primaryDiagnosis || rec.admissionDiagnosis || 'Khám tổng quát',
                department: rec.departmentName || rec.department || 'Đa khoa',
              });
            });
          }
        } catch (e) {
          console.warn('Lỗi nạp cận lâm sàng cho record', rec.id, e);
        }
      }

      setLabTests(allLabs);
      setImagings(allImgs);
    } catch (err) {
      console.error('Lỗi khi nạp dữ liệu cận lâm sàng:', err);
      message.error('Không thể nạp dữ liệu cận lâm sàng');
    } finally {
      setLoading(false);
    }
  }, []);

  // Lắng nghe sự kiện đồng bộ từ các tab khác
  useEffect(() => {
    loadData();

    let channel;
    try {
      channel = new BroadcastChannel('phr_clinical_sync');
      channel.onmessage = (event) => {
        if (event.data?.type === 'CLINICAL_UPDATED') {
          loadData();
        }
      };
    } catch (e) {
      console.warn('BroadcastChannel init error:', e);
    }

    return () => {
      if (channel) channel.close();
    };
  }, [loadData]);

  // Xử lý tạo mới Xét Nghiệm
  const handleCreateLabTest = async (values) => {
    setSubmittingLab(true);
    try {
      const dateVal = values.testDate || values.procedureDate;
      const formattedDate = dateVal
        ? (dayjs.isDayjs(dateVal) ? dateVal.format('YYYY-MM-DD') : dayjs(dateVal).format('YYYY-MM-DD'))
        : dayjs().format('YYYY-MM-DD');

      const payload = {
        medicalRecordId: values.medicalRecordId,
        testName: values.testName,
        testCategory: values.testCategory || 'Sinh Hóa Máu',
        testValue: values.testValue,
        referenceRange: values.referenceRange || 'Bình thường',
        unit: values.unit || '-',
        abnormal: !!values.abnormal,
        evaluation: values.evaluation || '',
        testDate: formattedDate,
        procedureDate: formattedDate,
      };

      await clinicalService.addLabTest(payload);
      notification.success({
        message: 'Lập Phiếu Xét Nghiệm Thành Công',
        description: `Đã thêm kết quả xét nghiệm "${payload.testName}" vào hồ sơ bệnh án. Dữ liệu đã đồng bộ sang màn hình bệnh nhân!`,
      });

      setLabModalVisible(false);
      labForm.resetFields();
      broadcastSync();
      await loadData();
    } catch (err) {
      console.error(err);
      notification.error({
        message: 'Lỗi khi lập phiếu xét nghiệm',
        description: err.response?.data?.message || err.message || 'Không thể tạo kết quả xét nghiệm',
      });
    } finally {
      setSubmittingLab(false);
    }
  };

  // Xử lý tạo mới Chẩn Đoán Hình Ảnh
  const handleCreateImaging = async (values) => {
    setSubmittingImaging(true);
    try {
      const payload = {
        medicalRecordId: values.medicalRecordId,
        imagingModality: values.imagingModality,
        anatomicalRegion: values.anatomicalRegion,
        findingsDescription: values.findingsDescription || '',
        conclusion: values.conclusion,
        imageUrl: uploadedImageUrl || values.imageUrl || '',
        procedureDate: values.procedureDate ? values.procedureDate.format('YYYY-MM-DD') : dayjs().format('YYYY-MM-DD'),
      };

      await clinicalService.addImaging(payload);
      notification.success({
        message: 'Lập Hồ Sơ Chẩn Đoán Hình Ảnh Thành Công',
        description: `Đã lưu hồ sơ phim chụp ${payload.imagingModality} (${payload.anatomicalRegion}). Dữ liệu và hình ảnh đã hiển thị real-time cho bệnh nhân!`,
      });

      setImagingModalVisible(false);
      imagingForm.resetFields();
      setUploadedImageUrl('');
      broadcastSync();
      await loadData();
    } catch (err) {
      console.error(err);
      notification.error({
        message: 'Lỗi khi lập hồ sơ CĐHA',
        description: err.response?.data?.message || err.message || 'Không thể tạo hồ sơ CĐHA',
      });
    } finally {
      setSubmittingImaging(false);
    }
  };

  // Xóa Xét Nghiệm
  const handleDeleteLabTest = async (id, testName) => {
    try {
      await clinicalService.deleteLabTest(id);
      message.success(`Đã xóa kết quả xét nghiệm "${testName}"`);
      broadcastSync();
      await loadData();
    } catch (err) {
      message.error(err.response?.data?.message || 'Không thể xóa kết quả xét nghiệm');
    }
  };

  // Xóa Chẩn Đoán Hình Ảnh
  const handleDeleteImaging = async (id, modality) => {
    try {
      await clinicalService.deleteImaging(id);
      message.success(`Đã xóa hồ sơ chẩn đoán hình ảnh ${modality}`);
      broadcastSync();
      await loadData();
    } catch (err) {
      message.error(err.response?.data?.message || 'Không thể xóa hồ sơ CĐHA');
    }
  };

  // Xử lý tải ảnh lên (Base64 Data URL)
  const handleImageFileChange = (file) => {
    const isImage = file.type.startsWith('image/');
    if (!isImage) {
      message.error('Vui lòng chỉ tải lên file hình ảnh (JPG, PNG, WebP)!');
      return false;
    }
    const isLt5M = file.size / 1024 / 1024 < 10;
    if (!isLt5M) {
      message.error('Dung lượng ảnh phải nhỏ hơn 10MB!');
      return false;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      setUploadedImageUrl(e.target.result);
      imagingForm.setFieldsValue({ imageUrl: e.target.result });
      message.success('Đã tải và xử lý hình ảnh thành công!');
    };
    reader.readAsDataURL(file);
    return false; // Ngăn Ant Design tự động upload HTTP
  };

  // Gợi ý chọn nhanh xét nghiệm
  const handleSelectPresetLab = (presetName) => {
    const preset = PRESET_LAB_TESTS.find((p) => p.name === presetName);
    if (preset) {
      labForm.setFieldsValue({
        testName: preset.name,
        testCategory: preset.category,
        unit: preset.unit,
        referenceRange: preset.range,
      });
    }
  };

  // Chọn nhanh mẫu phim chụp y khoa
  const handleSelectPresetImage = (preset) => {
    imagingForm.setFieldsValue({
      imagingModality: preset.modality,
      anatomicalRegion: preset.region,
      findingsDescription: preset.findings,
      conclusion: preset.conclusion,
      imageUrl: preset.url,
    });
    setUploadedImageUrl(preset.url);
    message.info(`Đã áp dụng mẫu: ${preset.title}`);
  };

  // Dữ liệu lọc Xét Nghiệm
  const filteredLabTests = useMemo(() => {
    return labTests.filter((item) => {
      const matchRecord = filterRecordId === 'ALL' || item.recordId === Number(filterRecordId);
      const matchCategory = filterCategory === 'ALL' || item.testCategory === filterCategory;
      const matchAbnormal = !filterAbnormalOnly || item.abnormal;
      const term = searchTerm.trim().toLowerCase();
      const matchSearch =
        !term ||
        (item.testName && item.testName.toLowerCase().includes(term)) ||
        (item.patientName && item.patientName.toLowerCase().includes(term)) ||
        (item.recordCode && item.recordCode.toLowerCase().includes(term));
      return matchRecord && matchCategory && matchAbnormal && matchSearch;
    });
  }, [labTests, filterRecordId, filterCategory, filterAbnormalOnly, searchTerm]);

  // Dữ liệu lọc Chẩn Đoán Hình Ảnh
  const filteredImagings = useMemo(() => {
    return imagings.filter((item) => {
      const matchRecord = filterRecordId === 'ALL' || item.recordId === Number(filterRecordId);
      const matchModality =
        filterModality === 'ALL' ||
        (item.imagingModality && item.imagingModality.toUpperCase().includes(filterModality.toUpperCase()));
      const term = searchTerm.trim().toLowerCase();
      const matchSearch =
        !term ||
        (item.imagingModality && item.imagingModality.toLowerCase().includes(term)) ||
        (item.anatomicalRegion && item.anatomicalRegion.toLowerCase().includes(term)) ||
        (item.patientName && item.patientName.toLowerCase().includes(term)) ||
        (item.recordCode && item.recordCode.toLowerCase().includes(term)) ||
        (item.conclusion && item.conclusion.toLowerCase().includes(term));
      return matchRecord && matchModality && matchSearch;
    });
  }, [imagings, filterRecordId, filterModality, searchTerm]);

  // Danh mục nhóm xét nghiệm
  const categoryOptions = useMemo(() => {
    const cats = new Set(labTests.map((t) => t.testCategory).filter(Boolean));
    return ['ALL', ...Array.from(cats)];
  }, [labTests]);

  // Columns cho Bảng Xét Nghiệm
  const labColumns = [
    {
      title: 'Bệnh Nhân & Bệnh Án',
      key: 'patient',
      width: 220,
      render: (_, r) => (
        <div>
          <Text strong style={{ color: '#0f172a' }}>{r.patientName}</Text>
          <div style={{ fontSize: 12, color: '#64748b' }}>
            <Tag color="cyan" style={{ marginRight: 4 }}>{r.recordCode}</Tag>
            <span>{r.department}</span>
          </div>
          <div style={{ fontSize: 12, color: '#94a3b8', fontStyle: 'italic' }}>
            Chẩn đoán: {r.diagnosis}
          </div>
        </div>
      ),
    },
    {
      title: 'Chỉ Số / Tên Xét Nghiệm',
      key: 'testName',
      render: (_, r) => (
        <div>
          <Text strong style={{ fontSize: 14 }}>{r.testName}</Text>
          <div style={{ marginTop: 2 }}>
            <Tag color="blue">{r.testCategory || 'Xét nghiệm chung'}</Tag>
          </div>
        </div>
      ),
    },
    {
      title: 'Kết Quả Đo Được',
      key: 'result',
      width: 150,
      render: (_, r) => (
        <div>
          <Text
            strong
            style={{
              fontSize: 16,
              color: r.abnormal ? '#ef4444' : '#10b981',
            }}
          >
            {r.testValue}
          </Text>
          <span style={{ marginLeft: 4, color: '#64748b', fontSize: 13 }}>{r.unit}</span>
        </div>
      ),
    },
    {
      title: 'Khoảng Tham Chiếu',
      dataIndex: 'referenceRange',
      key: 'referenceRange',
      width: 150,
      render: (val, r) => (
        <Text style={{ color: '#475569' }}>
          {val || 'Bình thường'} {r.unit && r.unit !== '-' ? `(${r.unit})` : ''}
        </Text>
      ),
    },
    {
      title: 'Cảnh Báo',
      key: 'abnormal',
      width: 130,
      render: (_, r) =>
        r.abnormal ? (
          <Tag color="error" icon={<ExclamationCircleOutlined />}>
            Bất Thường
          </Tag>
        ) : (
          <Tag color="success" icon={<CheckCircleOutlined />}>
            Bình Thường
          </Tag>
        ),
    },
    {
      title: 'Đánh Giá & Lời Dặn',
      dataIndex: 'evaluation',
      key: 'evaluation',
      render: (val) => val || <span style={{ color: '#94a3b8' }}>-</span>,
    },
    {
      title: 'Ngày XN',
      key: 'testDate',
      width: 110,
      render: (_, r) => {
        const d = r.testDate || r.procedureDate;
        return d ? formatDate(d) : '-';
      },
    },
    {
      title: 'Thao Tác',
      key: 'action',
      width: 80,
      render: (_, r) => (
        <Popconfirm
          title="Xác nhận xóa kết quả xét nghiệm này?"
          description="Hành động này sẽ xóa vĩnh viễn và đồng bộ ngay với người bệnh."
          onConfirm={() => handleDeleteLabTest(r.id, r.testName)}
          okText="Xóa"
          cancelText="Hủy"
          okButtonProps={{ danger: true }}
        >
          <Button danger type="text" icon={<DeleteOutlined />} size="small" />
        </Popconfirm>
      ),
    },
  ];

  return (
    <div style={{ padding: '0 4px' }}>
      {/* HEADER SECTION */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-start',
          marginBottom: 16,
          flexWrap: 'wrap',
          gap: 12,
        }}
      >
        <div>
          <Title level={3} style={{ margin: 0, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 8 }}>
            <ExperimentOutlined style={{ color: '#0f766e' }} />
            Xét Nghiệm & Chẩn Đoán Hình Ảnh
          </Title>
          <Text type="secondary" style={{ fontSize: 13 }}>
            Lập phiếu xét nghiệm sinh hóa/huyết học và hồ sơ phim chụp (X-quang, Siêu âm, CT, MRI, ECG) - Đồng bộ Real-time với Bệnh nhân
          </Text>
        </div>

        <Space wrap>
          <Button
            type="default"
            icon={<ReloadOutlined />}
            onClick={loadData}
            loading={loading}
          >
            Làm mới
          </Button>
          <Button
            type="primary"
            style={{ background: '#0f766e', borderColor: '#0f766e' }}
            icon={<ExperimentOutlined />}
            onClick={() => {
              labForm.resetFields();
              labForm.setFieldsValue({
                testDate: dayjs(),
                procedureDate: dayjs(),
                testCategory: 'Sinh Hóa Máu',
                abnormal: false,
                medicalRecordId: records[0]?.id,
              });
              setLabModalVisible(true);
            }}
          >
            + Lập Phiếu Xét Nghiệm
          </Button>
          <Button
            type="primary"
            style={{ background: '#0284c7', borderColor: '#0284c7' }}
            icon={<FileImageOutlined />}
            onClick={() => {
              imagingForm.resetFields();
              setUploadedImageUrl('');
              imagingForm.setFieldsValue({
                procedureDate: dayjs(),
                imagingModality: 'X-QUANG',
                anatomicalRegion: 'Ngực thẳng (Chest PA)',
                medicalRecordId: records[0]?.id,
              });
              setImagingModalVisible(true);
            }}
          >
            + Lập Hồ Sơ CĐHA (Phim Chụp)
          </Button>
        </Space>
      </div>

      {/* FILTER BAR */}
      <Card
        size="small"
        style={{
          marginBottom: 16,
          borderRadius: 12,
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        }}
      >
        <Row gutter={[12, 12]} align="middle">
          <Col xs={24} sm={12} md={7}>
            <Input
              prefix={<SearchOutlined style={{ color: '#94a3b8' }} />}
              placeholder="Tìm theo tên XN, phim chụp, bệnh nhân, mã BA..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              allowClear
            />
          </Col>

          <Col xs={24} sm={12} md={7}>
            <Select
              style={{ width: '100%' }}
              value={filterRecordId}
              onChange={setFilterRecordId}
              placeholder="Lọc theo đợt khám / bệnh nhân"
            >
              <Option value="ALL">📋 Tất cả bệnh nhân & đợt khám ({records.length})</Option>
              {records.map((rec) => (
                <Option key={rec.id} value={rec.id}>
                  {rec.profileFullName || rec.patientName || 'Bệnh nhân'} - {rec.medicalRecordCode || `#BA-${rec.id}`}
                </Option>
              ))}
            </Select>
          </Col>

          {activeTab === 'lab' && (
            <>
              <Col xs={12} sm={6} md={5}>
                <Select
                  style={{ width: '100%' }}
                  value={filterCategory}
                  onChange={setFilterCategory}
                  placeholder="Nhóm xét nghiệm"
                >
                  {categoryOptions.map((cat) => (
                    <Option key={cat} value={cat}>
                      {cat === 'ALL' ? 'Tất cả nhóm XN' : cat}
                    </Option>
                  ))}
                </Select>
              </Col>
              <Col xs={12} sm={6} md={5}>
                <Checkbox
                  checked={filterAbnormalOnly}
                  onChange={(e) => setFilterAbnormalOnly(e.target.checked)}
                >
                  <Text style={{ color: '#dc2626', fontWeight: 500 }}>Chỉ chỉ số bất thường</Text>
                </Checkbox>
              </Col>
            </>
          )}

          {activeTab === 'imaging' && (
            <Col xs={24} sm={12} md={6}>
              <Select
                style={{ width: '100%' }}
                value={filterModality}
                onChange={setFilterModality}
                placeholder="Phương pháp chụp"
              >
                <Option value="ALL">Tất cả phương pháp</Option>
                <Option value="XRAY">X-quang</Option>
                <Option value="ULTRASOUND">Siêu âm</Option>
                <Option value="CT">Cắt lớp vi tính (CT)</Option>
                <Option value="MRI">Cộng hưởng từ (MRI)</Option>
                <Option value="ECG">Điện tâm đồ (ECG)</Option>
              </Select>
            </Col>
          )}
        </Row>
      </Card>

      {/* MAIN TABS CONTAINER */}
      <Card
        style={{
          borderRadius: 12,
          boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
        }}
        bodyStyle={{ padding: '8px 16px 20px' }}
      >
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          size="large"
          items={[
            {
              key: 'lab',
              label: (
                <Space>
                  <ExperimentOutlined />
                  <span>Kết Quả Xét Nghiệm</span>
                  <Badge
                    count={filteredLabTests.length}
                    style={{ backgroundColor: activeTab === 'lab' ? '#0f766e' : '#94a3b8' }}
                  />
                </Space>
              ),
              children: (
                <Spin spinning={loading}>
                  <Table
                    dataSource={filteredLabTests}
                    columns={labColumns}
                    rowKey="id"
                    pagination={{ pageSize: 10, showSizeChanger: true }}
                    locale={{
                      emptyText: (
                        <Empty
                          description="Chưa có kết quả xét nghiệm nào phù hợp bộ lọc"
                          image={Empty.PRESENTED_IMAGE_SIMPLE}
                        />
                      ),
                    }}
                  />
                </Spin>
              ),
            },
            {
              key: 'imaging',
              label: (
                <Space>
                  <FileImageOutlined />
                  <span>Chẩn Đoán Hình Ảnh (Phim Chụp)</span>
                  <Badge
                    count={filteredImagings.length}
                    style={{ backgroundColor: activeTab === 'imaging' ? '#0284c7' : '#94a3b8' }}
                  />
                </Space>
              ),
              children: (
                <Spin spinning={loading}>
                  {filteredImagings.length === 0 ? (
                    <Empty
                      description="Chưa có hồ sơ chẩn đoán hình ảnh nào"
                      image={Empty.PRESENTED_IMAGE_SIMPLE}
                      style={{ padding: '40px 0' }}
                    />
                  ) : (
                    <Row gutter={[16, 16]}>
                      {filteredImagings.map((img) => (
                        <Col xs={24} sm={12} lg={8} key={img.id}>
                          <Card
                            hoverable
                            style={{
                              borderRadius: 12,
                              overflow: 'hidden',
                              border: '1px solid #e2e8f0',
                              height: '100%',
                              display: 'flex',
                              flexDirection: 'column',
                            }}
                            bodyStyle={{ padding: 14, flex: 1, display: 'flex', flexDirection: 'column' }}
                            cover={
                              img.imageUrl ? (
                                <div style={{ height: 220, overflow: 'hidden', background: '#0f172a', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                  <Image
                                    alt={img.anatomicalRegion || 'Phim chụp'}
                                    src={img.imageUrl}
                                    style={{
                                      maxHeight: 220,
                                      width: '100%',
                                      objectFit: 'cover',
                                    }}
                                  />
                                </div>
                              ) : (
                                <div
                                  style={{
                                    height: 160,
                                    background: '#f8fafc',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#94a3b8',
                                    borderBottom: '1px solid #f1f5f9',
                                  }}
                                >
                                  <PictureOutlined style={{ fontSize: 36, marginBottom: 8 }} />
                                  <Text type="secondary">Chưa đính kèm file ảnh</Text>
                                </div>
                              )
                            }
                          >
                            <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                              <Tag color="cyan" style={{ fontWeight: 600, fontSize: 12 }}>
                                {img.imagingModality}
                              </Tag>
                              <Text type="secondary" style={{ fontSize: 12 }}>
                                <CalendarOutlined style={{ marginRight: 4 }} />
                                {img.procedureDate ? formatDate(img.procedureDate) : '-'}
                              </Text>
                            </div>

                            <Title level={5} style={{ margin: '0 0 4px', color: '#0f172a' }}>
                              {img.anatomicalRegion || 'Vị trí chụp'}
                            </Title>

                            <div style={{ fontSize: 12, color: '#64748b', marginBottom: 8 }}>
                              <UserOutlined style={{ marginRight: 4 }} />
                              <Text strong style={{ color: '#334155' }}>{img.patientName}</Text>
                              <span style={{ marginLeft: 6 }}>({img.recordCode})</span>
                            </div>

                            {img.findingsDescription && (
                              <div style={{ marginBottom: 6, fontSize: 13, color: '#475569' }}>
                                <Text strong style={{ color: '#0f172a' }}>Mô tả: </Text>
                                <span style={{ whiteSpace: 'pre-line' }}>{img.findingsDescription}</span>
                              </div>
                            )}

                            <div
                              style={{
                                marginTop: 'auto',
                                paddingTop: 8,
                                borderTop: '1px dashed #e2e8f0',
                                fontSize: 13,
                              }}
                            >
                              <Text strong style={{ color: '#0284c7' }}>Kết luận: </Text>
                              <Text style={{ fontWeight: 500, color: '#0f172a' }}>{img.conclusion}</Text>
                            </div>

                            <div style={{ marginTop: 12, display: 'flex', justifyContent: 'flex-end' }}>
                              <Popconfirm
                                title="Xác nhận xóa hồ sơ phim chụp này?"
                                onConfirm={() => handleDeleteImaging(img.id, img.imagingModality)}
                                okText="Xóa"
                                cancelText="Hủy"
                                okButtonProps={{ danger: true }}
                              >
                                <Button danger type="text" icon={<DeleteOutlined />} size="small">
                                  Xóa
                                </Button>
                              </Popconfirm>
                            </div>
                          </Card>
                        </Col>
                      ))}
                    </Row>
                  )}
                </Spin>
              ),
            },
          ]}
        />
      </Card>

      {/* MODAL 1: LẬP PHIẾU XÉT NGHIỆM MỚI */}
      <Modal
        title={
          <Space>
            <ExperimentOutlined style={{ color: '#0f766e', fontSize: 20 }} />
            <span style={{ fontSize: 17, fontWeight: 600 }}>Lập Phiếu Xét Nghiệm Mới Cho Bệnh Nhân</span>
          </Space>
        }
        open={labModalVisible}
        onCancel={() => setLabModalVisible(false)}
        footer={null}
        width={680}
        destroyOnClose
      >
        <Form form={labForm} layout="vertical" onFinish={handleCreateLabTest} style={{ marginTop: 12 }}>
          <Form.Item
            name="medicalRecordId"
            label="Chọn Bệnh Án / Bệnh Nhân Chỉ Định"
            rules={[{ required: true, message: 'Vui lòng chọn đợt khám của bệnh nhân!' }]}
          >
            <Select placeholder="Chọn đợt khám điều trị...">
              {records.map((r) => (
                <Option key={r.id} value={r.id}>
                  {r.profileFullName || r.patientName || 'Bệnh nhân'} - {r.medicalRecordCode || `#BA-${r.id}`} ({r.departmentName || r.department || 'Đa khoa'} - {r.primaryDiagnosis || 'Khám bệnh'})
                </Option>
              ))}
            </Select>
          </Form.Item>

          {/* Gợi ý mẫu xét nghiệm nhanh */}
          <div style={{ marginBottom: 12 }}>
            <Text type="secondary" style={{ fontSize: 12, marginRight: 6 }}>
              ⚡ Gợi ý xét nghiệm phổ biến:
            </Text>
            <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {PRESET_LAB_TESTS.slice(0, 6).map((preset) => (
                <Tag
                  key={preset.name}
                  color="processing"
                  style={{ cursor: 'pointer', borderRadius: 6 }}
                  onClick={() => handleSelectPresetLab(preset.name)}
                >
                  + {preset.name}
                </Tag>
              ))}
            </div>
          </div>

          <Row gutter={12}>
            <Col xs={24} sm={14}>
              <Form.Item
                name="testName"
                label="Tên Xét Nghiệm"
                rules={[{ required: true, message: 'Nhập tên chỉ số xét nghiệm!' }]}
              >
                <Input placeholder="Ví dụ: Đường huyết đói (Glucose)..." />
              </Form.Item>
            </Col>
            <Col xs={24} sm={10}>
              <Form.Item
                name="testCategory"
                label="Nhóm Xét Nghiệm"
                rules={[{ required: true, message: 'Chọn hoặc nhập nhóm XN!' }]}
              >
                <Select placeholder="Chọn phân loại">
                  <Option value="Sinh Hóa Máu">Sinh Hóa Máu</Option>
                  <Option value="Huyết Học">Huyết Học</Option>
                  <Option value="Nước Tiểu">Nước Tiểu</Option>
                  <Option value="Miễn Dịch & Vi Sinh">Miễn Dịch & Vi Sinh</Option>
                  <Option value="Đông Máu">Đông Máu</Option>
                  <Option value="Khác">Khác</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col xs={24} sm={8}>
              <Form.Item
                name="testValue"
                label="Kết Quả Đo Được"
                rules={[{ required: true, message: 'Nhập giá trị đo!' }]}
              >
                <Input placeholder="Ví dụ: 8.4 hoặc Âm tính" />
              </Form.Item>
            </Col>
            <Col xs={12} sm={8}>
              <Form.Item name="unit" label="Đơn Vị Đo">
                <Input placeholder="mmol/L, U/L, g/L..." />
              </Form.Item>
            </Col>
            <Col xs={12} sm={8}>
              <Form.Item name="referenceRange" label="Khoảng Tham Chiếu">
                <Input placeholder="Ví dụ: 3.9 - 6.4" />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12} align="middle">
            <Col xs={24} sm={12}>
              <Form.Item
                name="testDate"
                label="Ngày Thực Hiện Xét Nghiệm"
                rules={[{ required: true, message: 'Chọn ngày thực hiện!' }]}
              >
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
            <Col xs={24} sm={12}>
              <Form.Item
                name="abnormal"
                valuePropName="checked"
                label="Đánh Giá Chỉ Số Vượt Ngưỡng"
                style={{ marginBottom: 24 }}
              >
                <Switch
                  checkedChildren="Bất Thường"
                  unCheckedChildren="Bình Thường"
                  style={{
                    backgroundColor: labForm.getFieldValue('abnormal') ? '#ef4444' : '#10b981',
                  }}
                />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="evaluation" label="Nhận Định & Lời Dặn Bác Sĩ">
            <TextArea
              rows={2}
              placeholder="Nhận xét chuyên môn (ví dụ: Tăng nhẹ đường huyết đói, đề nghị theo dõi dung nạp glucose và chế độ ăn...)"
            />
          </Form.Item>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 16 }}>
            <Button onClick={() => setLabModalVisible(false)}>Hủy Bỏ</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={submittingLab}
              style={{ background: '#0f766e', borderColor: '#0f766e' }}
            >
              Lưu & Phát Hành Kết Quả
            </Button>
          </div>
        </Form>
      </Modal>

      {/* MODAL 2: LẬP HỒ SƠ CHẨN ĐOÁN HÌNH ẢNH (PHIM CHỤP) MỚI */}
      <Modal
        title={
          <Space>
            <FileImageOutlined style={{ color: '#0284c7', fontSize: 20 }} />
            <span style={{ fontSize: 17, fontWeight: 600 }}>Lập Hồ Sơ Chẩn Đoán Hình Ảnh (Phim Chụp)</span>
          </Space>
        }
        open={imagingModalVisible}
        onCancel={() => setImagingModalVisible(false)}
        footer={null}
        width={760}
        destroyOnClose
      >
        <Form form={imagingForm} layout="vertical" onFinish={handleCreateImaging} style={{ marginTop: 12 }}>
          <Form.Item
            name="medicalRecordId"
            label="Chọn Bệnh Án / Bệnh Nhân Chỉ Định"
            rules={[{ required: true, message: 'Vui lòng chọn đợt khám của bệnh nhân!' }]}
          >
            <Select placeholder="Chọn đợt khám điều trị...">
              {records.map((r) => (
                <Option key={r.id} value={r.id}>
                  {r.profileFullName || r.patientName || 'Bệnh nhân'} - {r.medicalRecordCode || `#BA-${r.id}`} ({r.departmentName || r.department || 'Đa khoa'})
                </Option>
              ))}
            </Select>
          </Form.Item>

          {/* Quick Preset Buttons */}
          <div style={{ marginBottom: 12 }}>
            <Text type="secondary" style={{ fontSize: 12, marginRight: 6 }}>
              ⚡ Áp dụng mẫu chuẩn y khoa:
            </Text>
            <div style={{ marginTop: 6, display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {SAMPLE_MEDICAL_IMAGES.map((preset) => (
                <Tag
                  key={preset.title}
                  color="cyan"
                  style={{ cursor: 'pointer', borderRadius: 6 }}
                  onClick={() => handleSelectPresetImage(preset)}
                >
                  📷 {preset.title}
                </Tag>
              ))}
            </div>
          </div>

          <Row gutter={12}>
            <Col xs={24} sm={10}>
              <Form.Item
                name="imagingModality"
                label="Phương Pháp Chẩn Đoán"
                rules={[{ required: true, message: 'Chọn phương pháp chụp/chiếu!' }]}
              >
                <Select placeholder="Chọn phương pháp">
                  <Option value="X-QUANG">X-QUANG (Kỹ thuật số)</Option>
                  <Option value="SIÊU ÂM">SIÊU ÂM (Doppler màu)</Option>
                  <Option value="CT SCAN">CT SCAN (Cắt lớp vi tính)</Option>
                  <Option value="MRI">MRI (Cộng hưởng từ)</Option>
                  <Option value="ĐIỆN TÂM ĐỒ (ECG)">ĐIỆN TÂM ĐỒ (ECG)</Option>
                  <Option value="NỘI SOI">NỘI SOI (Endoscopy)</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col xs={24} sm={14}>
              <Form.Item
                name="anatomicalRegion"
                label="Vị Trí Giải Phẫu / Bộ Phận Chụp"
                rules={[{ required: true, message: 'Nhập vị trí giải phẫu!' }]}
              >
                <Input placeholder="Ví dụ: Ngực thẳng (Chest PA), Ổ bụng tổng quát, Sọ não..." />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={12}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="procedureDate"
                label="Ngày Thực Hiện"
                rules={[{ required: true, message: 'Chọn ngày thực hiện!' }]}
              >
                <DatePicker style={{ width: '100%' }} format="DD/MM/YYYY" />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item name="findingsDescription" label="Mô Tả Hình Ảnh Quan Sát Được">
            <TextArea
              rows={3}
              placeholder="Ghi nhận tổn thương: phế trường, bóng tim, bờ xương, nhu mô, dịch tự do..."
            />
          </Form.Item>

          <Form.Item
            name="conclusion"
            label="Kết Luận Của Bác Sĩ CĐHA"
            rules={[{ required: true, message: 'Vui lòng ghi kết luận chẩn đoán!' }]}
          >
            <TextArea
              rows={2}
              placeholder="Ví dụ: Hình ảnh tổn thương phế nang khu trú thùy dưới phổi phải, theo dõi viêm phổi..."
            />
          </Form.Item>

          {/* KHU VỰC TẢI ẢNH PHIM CHỤP */}
          <Card
            size="small"
            style={{
              marginBottom: 16,
              background: '#f8fafc',
              border: '1px dashed #cbd5e1',
              borderRadius: 8,
            }}
          >
            <div style={{ marginBottom: 8 }}>
              <Text strong style={{ color: '#0f172a' }}>
                <UploadOutlined style={{ marginRight: 6 }} />
                Đính Kèm Ảnh Phim Chụp (Upload File Ảnh)
              </Text>
              <div style={{ fontSize: 12, color: '#64748b' }}>
                Hỗ trợ định dạng JPG, PNG, WebP (Tối đa 10MB). Ảnh được mã hóa an toàn và đồng bộ trực tiếp tới bệnh nhân.
              </div>
            </div>

            <Row gutter={16} align="middle">
              <Col xs={24} sm={12}>
                <Upload
                  beforeUpload={handleImageFileChange}
                  showUploadList={false}
                  accept="image/*"
                >
                  <Button icon={<UploadOutlined />} style={{ width: '100%' }}>
                    Chọn file ảnh từ máy tính
                  </Button>
                </Upload>

                <Form.Item name="imageUrl" label="Hoặc nhập đường dẫn ảnh (URL)" style={{ marginTop: 12, marginBottom: 0 }}>
                  <Input
                    placeholder="https://..."
                    value={uploadedImageUrl}
                    onChange={(e) => setUploadedImageUrl(e.target.value)}
                  />
                </Form.Item>
              </Col>

              <Col xs={24} sm={12}>
                {uploadedImageUrl ? (
                  <div style={{ textAlign: 'center' }}>
                    <Image
                      src={uploadedImageUrl}
                      alt="Ảnh xem trước"
                      style={{
                        maxHeight: 140,
                        maxWidth: '100%',
                        borderRadius: 6,
                        objectFit: 'contain',
                        border: '1px solid #e2e8f0',
                      }}
                    />
                    <div style={{ marginTop: 6 }}>
                      <Button
                        size="small"
                        danger
                        type="link"
                        onClick={() => {
                          setUploadedImageUrl('');
                          imagingForm.setFieldsValue({ imageUrl: '' });
                        }}
                      >
                        Xóa ảnh này
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div
                    style={{
                      height: 100,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#94a3b8',
                      border: '1px dashed #cbd5e1',
                      borderRadius: 6,
                      background: '#fff',
                    }}
                  >
                    <PictureOutlined style={{ fontSize: 24, marginBottom: 4 }} />
                    <span style={{ fontSize: 12 }}>Chưa có ảnh phim chụp</span>
                  </div>
                )}
              </Col>
            </Row>
          </Card>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <Button onClick={() => setImagingModalVisible(false)}>Hủy Bỏ</Button>
            <Button
              type="primary"
              htmlType="submit"
              loading={submittingImaging}
              style={{ background: '#0284c7', borderColor: '#0284c7' }}
            >
              Lưu & Phát Hành Phim Chụp
            </Button>
          </div>
        </Form>
      </Modal>
    </div>
  );
};

export default DoctorClinicalPage;

