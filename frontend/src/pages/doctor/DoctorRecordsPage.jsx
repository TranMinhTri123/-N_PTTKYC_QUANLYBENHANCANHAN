import React, { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Tag,
  Button,
  Space,
  Modal,
  Input,
  message,
  Typography,
  Tabs,
  Row,
  Col,
  Descriptions,
  Badge,
  Popconfirm,
  Tooltip,
  Alert,
} from 'antd';
import {
  FileAddOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  EyeOutlined,
  FilePdfOutlined,
  ReloadOutlined,
  ExclamationCircleOutlined,
  HistoryOutlined,
  MedicineBoxOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import medicalRecordService from '../../services/medicalRecordService';
import { formatVnDate } from '../../utils/medicalCalculators';
import { useAuth } from '../../context/AuthContext';

const { Title, Text, Paragraph } = Typography;
const { TextArea } = Input;

export const DoctorRecordsPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState(null); // null = all
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });

  // Modals state
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Publish confirmation modal
  const [publishModalVisible, setPublishModalVisible] = useState(false);
  const [recordToPublish, setRecordToPublish] = useState(null);
  const [publishing, setPublishing] = useState(false);

  // Void modal
  const [voidModalVisible, setVoidModalVisible] = useState(false);
  const [recordToVoid, setRecordToVoid] = useState(null);
  const [voidReason, setVoidReason] = useState('');
  const [voiding, setVoiding] = useState(false);

  const fetchRecords = async (page = 1, pageSize = 10, status = statusFilter) => {
    setLoading(true);
    try {
      const params = {
        page: page - 1,
        size: pageSize,
      };
      if (status) {
        params.status = status;
      }
      const res = await medicalRecordService.getMyRecords(params);
      const data = res?.data || {};
      const list = data.content || (Array.isArray(res?.data) ? res.data : []);
      setRecords(list);
      setPagination({
        current: (data.pageNumber || 0) + 1,
        pageSize: data.pageSize || pageSize,
        total: data.totalElements || list.length,
      });
    } catch (err) {
      message.error(err.message || 'Không thể tải danh sách bệnh án của bạn');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRecords(1, pagination.pageSize, statusFilter);
  }, [statusFilter]);

  const handleTableChange = (pag) => {
    fetchRecords(pag.current, pag.pageSize, statusFilter);
  };

  const handleTabChange = (key) => {
    const newStatus = key === 'ALL' ? null : key;
    setStatusFilter(newStatus);
  };

  // Xem chi tiết
  const handleViewDetail = async (record) => {
    setDetailLoading(true);
    setDetailModalVisible(true);
    try {
      const res = await medicalRecordService.getRecordById(record.id);
      setSelectedRecord(res?.data || record);
    } catch (err) {
      message.error(err.message || 'Lỗi khi tải chi tiết bệnh án');
      setSelectedRecord(record);
    } finally {
      setDetailLoading(false);
    }
  };

  // Mở modal xác nhận phát hành
  const handleOpenPublishModal = (record) => {
    setRecordToPublish(record);
    setPublishModalVisible(true);
  };

  const handleConfirmPublish = async () => {
    if (!recordToPublish) return;
    setPublishing(true);
    try {
      await medicalRecordService.publishRecord(recordToPublish.id);
      message.success(`Đã phát hành bệnh án ${recordToPublish.medicalRecordCode || recordToPublish.id} thành công!`);
      setPublishModalVisible(false);
      setRecordToPublish(null);
      fetchRecords(pagination.current, pagination.pageSize, statusFilter);
      if (detailModalVisible && selectedRecord?.id === recordToPublish.id) {
        setDetailModalVisible(false);
      }
    } catch (err) {
      message.error(err.message || 'Lỗi khi phát hành bệnh án');
    } finally {
      setPublishing(false);
    }
  };

  // Mở modal thu hồi / hủy
  const handleOpenVoidModal = (record) => {
    setRecordToVoid(record);
    setVoidReason('');
    setVoidModalVisible(true);
  };

  const handleConfirmVoid = async () => {
    if (!recordToVoid) return;
    if (!voidReason.trim()) {
      message.warning('Vui lòng nhập lý do thu hồi bệnh án!');
      return;
    }
    setVoiding(true);
    try {
      await medicalRecordService.voidRecord(recordToVoid.id, voidReason.trim());
      message.success(`Đã thu hồi bệnh án ${recordToVoid.medicalRecordCode || recordToVoid.id}!`);
      setVoidModalVisible(false);
      setRecordToVoid(null);
      setVoidReason('');
      fetchRecords(pagination.current, pagination.pageSize, statusFilter);
      if (detailModalVisible && selectedRecord?.id === recordToVoid.id) {
        setDetailModalVisible(false);
      }
    } catch (err) {
      message.error(err.message || 'Lỗi khi thu hồi bệnh án');
    } finally {
      setVoiding(false);
    }
  };

  // Xóa mềm (chỉ DRAFT / COMPLETED)
  const handleDelete = async (record) => {
    try {
      await medicalRecordService.deleteRecord(record.id);
      message.success('Đã xóa mềm bệnh án nháp thành công!');
      fetchRecords(pagination.current, pagination.pageSize, statusFilter);
      if (detailModalVisible && selectedRecord?.id === record.id) {
        setDetailModalVisible(false);
      }
    } catch (err) {
      message.error(err.message || 'Lỗi khi xóa bệnh án');
    }
  };

  // Đi đến màn hình chỉnh sửa
  const handleEdit = (record) => {
    navigate('/doctor/records/create', { state: { editRecordId: record.id } });
  };

  const getStatusTag = (status) => {
    switch (status) {
      case 'DRAFT':
        return <Tag color="warning" icon={<EditOutlined />}>Bản Nháp (DRAFT)</Tag>;
      case 'COMPLETED':
        return <Tag color="processing" icon={<CheckCircleOutlined />}>Khám Xong (COMPLETED)</Tag>;
      case 'PUBLISHED':
        return <Tag color="success" icon={<CheckCircleOutlined />}>Đã Phát Hành (PUBLISHED)</Tag>;
      case 'VOIDED':
        return <Tag color="error" icon={<CloseCircleOutlined />}>Đã Thu Hồi (VOIDED)</Tag>;
      default:
        return <Tag>{status || 'DRAFT'}</Tag>;
    }
  };

  const columns = [
    {
      title: 'Mã Bệnh Án',
      dataIndex: 'medicalRecordCode',
      key: 'medicalRecordCode',
      render: (val, r) => (
        <div>
          <Text strong style={{ color: '#0f766e' }}>
            {val || r.patientMedicalCode || `BA-${r.id}`}
          </Text>
          <div style={{ fontSize: 12, color: '#64748b' }}>
            ID: #{r.id}
          </div>
        </div>
      ),
    },
    {
      title: 'Bệnh Nhân',
      dataIndex: 'profileFullName',
      key: 'profileFullName',
      render: (val) => <Text strong>{val || 'Chưa cập nhật'}</Text>,
    },
    {
      title: 'Chuyên Khoa',
      dataIndex: 'departmentName',
      key: 'departmentName',
      render: (val, r) => (
        <div>
          <div>{val || r.recordType}</div>
          <div style={{ fontSize: 12, color: '#64748b' }}>{r.hospitalName}</div>
        </div>
      ),
    },
    {
      title: 'Ngày Khám',
      dataIndex: 'visitDate',
      key: 'visitDate',
      render: (val) => formatVnDate(val),
    },
    {
      title: 'Chẩn Đoán Chính',
      dataIndex: 'primaryDiagnosis',
      key: 'primaryDiagnosis',
      ellipsis: true,
      render: (val, r) => (
        <span>
          {r.primaryIcd10 && <Tag color="blue" style={{ marginRight: 4 }}>{r.primaryIcd10}</Tag>}
          {val || 'Chưa có chẩn đoán'}
        </span>
      ),
    },
    {
      title: 'Trạng Thái',
      dataIndex: 'status',
      key: 'status',
      render: (status) => getStatusTag(status),
    },
    {
      title: 'Phiên Bản',
      dataIndex: 'version',
      key: 'version',
      render: (val, r) => (
        <Space size={4}>
          <Tag color="cyan">v{val || 1}</Tag>
          {r.isLatest === false && <Tag color="default">Cũ</Tag>}
        </Space>
      ),
    },
    {
      title: 'Thao Tác',
      key: 'actions',
      render: (_, r) => {
        const isDraftOrCompleted = r.status === 'DRAFT' || r.status === 'COMPLETED';
        const isPublished = r.status === 'PUBLISHED';
        const isVoided = r.status === 'VOIDED';

        return (
          <Space wrap size="small">
            <Tooltip title="Xem chi tiết">
              <Button
                icon={<EyeOutlined />}
                size="small"
                onClick={() => handleViewDetail(r)}
              />
            </Tooltip>

            {!isVoided && (
              <Tooltip title={isPublished ? "Sửa tạo phiên bản mới (v+1)" : "Chỉnh sửa bệnh án"}>
                <Button
                  icon={<EditOutlined />}
                  size="small"
                  type="primary"
                  ghost
                  onClick={() => handleEdit(r)}
                >
                  Sửa
                </Button>
              </Tooltip>
            )}

            {isDraftOrCompleted && (
              <Tooltip title="Kê đơn thuốc cho bệnh án này">
                <Button
                  icon={<MedicineBoxOutlined />}
                  size="small"
                  style={{ color: '#0284c7', borderColor: '#0284c7' }}
                  onClick={() => navigate('/doctor/prescriptions/create', { state: { recordId: r.id, profileId: r.profileId } })}
                >
                  Kê đơn
                </Button>
              </Tooltip>
            )}

            {isDraftOrCompleted && (
              <Tooltip title="Phát hành cho bệnh nhân xem">
                <Button
                  icon={<CheckCircleOutlined />}
                  size="small"
                  style={{ color: '#059669', borderColor: '#059669' }}
                  onClick={() => handleOpenPublishModal(r)}
                >
                  Phát hành
                </Button>
              </Tooltip>
            )}

            {isDraftOrCompleted && (
              <Popconfirm
                title="Xóa mềm bệnh án nháp này?"
                description="Bệnh án sẽ được đánh dấu xóa (deleted_at) và ghi vết kiểm toán."
                onConfirm={() => handleDelete(r)}
                okText="Xác nhận xóa"
                cancelText="Hủy"
                okButtonProps={{ danger: true }}
              >
                <Tooltip title="Xóa mềm">
                  <Button icon={<DeleteOutlined />} size="small" danger />
                </Tooltip>
              </Popconfirm>
            )}

            {isPublished && (
              <Tooltip title="Thu hồi / Hủy bệnh án đã phát hành">
                <Button
                  icon={<CloseCircleOutlined />}
                  size="small"
                  danger
                  onClick={() => handleOpenVoidModal(r)}
                >
                  Thu hồi (VOID)
                </Button>
              </Tooltip>
            )}
          </Space>
        );
      },
    },
  ];

  return (
    <div style={{ padding: '4px 0' }}>
      <Row justify="space-between" align="middle" style={{ marginBottom: 16 }}>
        <Col>
          <Space align="center">
            <Title level={3} style={{ margin: 0, color: '#0f766e' }}>
              Bệnh Án Của Tôi
            </Title>
            <Tag color="teal">BS: {user?.fullName || 'Bác sĩ điều trị'}</Tag>
          </Space>
          <div style={{ color: '#64748b', fontSize: 13, marginTop: 4 }}>
            Quản lý các đợt khám và bệnh án do bạn tạo lập: Lập nháp, chỉnh sửa, phát hành hoặc thu hồi
          </div>
        </Col>
        <Col>
          <Space>
            <Button
              icon={<ReloadOutlined />}
              onClick={() => fetchRecords(pagination.current, pagination.pageSize, statusFilter)}
            >
              Làm mới
            </Button>
            <Button
              type="primary"
              icon={<FileAddOutlined />}
              style={{ background: '#0f766e', borderColor: '#0f766e' }}
              onClick={() => navigate('/doctor/records/create')}
            >
              Lập Bệnh Án Mới
            </Button>
          </Space>
        </Col>
      </Row>

      <Card style={{ borderRadius: 12, boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <Tabs
          defaultActiveKey="ALL"
          onChange={handleTabChange}
          items={[
            { key: 'ALL', label: 'Tất Cả Bệnh Án' },
            { key: 'DRAFT', label: 'Bản Nháp (DRAFT)' },
            { key: 'COMPLETED', label: 'Khám Xong (COMPLETED)' },
            { key: 'PUBLISHED', label: 'Đã Phát Hành (PUBLISHED)' },
            { key: 'VOIDED', label: 'Đã Thu Hồi (VOIDED)' },
          ]}
        />

        <Table
          columns={columns}
          dataSource={records}
          rowKey="id"
          loading={loading}
          pagination={pagination}
          onChange={handleTableChange}
          locale={{ emptyText: 'Không tìm thấy bệnh án nào trong mục này' }}
        />
      </Card>

      {/* MODAL CHI TIẾT BỆNH ÁN */}
      <Modal
        title={
          <Space>
            <span>Chi Tiết Bệnh Án: #{selectedRecord?.id}</span>
            {selectedRecord && getStatusTag(selectedRecord.status)}
            <Tag color="cyan">v{selectedRecord?.version || 1}</Tag>
          </Space>
        }
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        width={850}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            Đóng
          </Button>,
          selectedRecord && (selectedRecord.status === 'DRAFT' || selectedRecord.status === 'COMPLETED') && (
            <Button
              key="publish"
              type="primary"
              icon={<CheckCircleOutlined />}
              style={{ background: '#059669', borderColor: '#059669' }}
              onClick={() => {
                setDetailModalVisible(false);
                handleOpenPublishModal(selectedRecord);
              }}
            >
              Phát Hành
            </Button>
          ),
          selectedRecord && selectedRecord.status === 'PUBLISHED' && (
            <Button
              key="void"
              danger
              icon={<CloseCircleOutlined />}
              onClick={() => {
                setDetailModalVisible(false);
                handleOpenVoidModal(selectedRecord);
              }}
            >
              Thu Hồi (VOID)
            </Button>
          ),
          selectedRecord && (
            <Button
              key="pdf"
              icon={<FilePdfOutlined />}
              onClick={() => medicalRecordService.downloadPdf(selectedRecord.id, selectedRecord.medicalRecordCode)}
            >
              Tải PDF
            </Button>
          ),
        ]}
      >
        {detailLoading ? (
          <div style={{ textAlign: 'center', padding: 40 }}>Đang tải chi tiết...</div>
        ) : selectedRecord ? (
          <div>
            {selectedRecord.status === 'VOIDED' && (
              <Alert
                type="error"
                showIcon
                message="Bệnh án này đã bị Thu Hồi / Hủy (VOIDED)"
                description={`Lý do: ${selectedRecord.voidedReason || 'Không ghi nhận lý do'} (Thu hồi lúc: ${formatVnDate(selectedRecord.voidedAt)})`}
                style={{ marginBottom: 16 }}
              />
            )}

            <Descriptions bordered size="small" column={{ xs: 1, sm: 2, md: 3 }}>
              <Descriptions.Item label="Mã Bệnh Án" span={1}>
                <strong>{selectedRecord.medicalRecordCode || `BA-${selectedRecord.id}`}</strong>
              </Descriptions.Item>
              <Descriptions.Item label="Bệnh Nhân" span={1}>
                <strong>{selectedRecord.profileFullName || 'Bệnh nhân'}</strong>
              </Descriptions.Item>
              <Descriptions.Item label="Ngày Khám" span={1}>
                {formatVnDate(selectedRecord.visitDate)}
              </Descriptions.Item>

              <Descriptions.Item label="Cơ Sở Y Tế" span={2}>
                {selectedRecord.hospitalName || 'Bệnh viện Đa khoa PHR'}
              </Descriptions.Item>
              <Descriptions.Item label="Khoa Điều Trị" span={1}>
                {selectedRecord.departmentName}
              </Descriptions.Item>

              <Descriptions.Item label="Lý Do Khám" span={3}>
                {selectedRecord.chiefComplaint || 'Không có ghi nhận'}
              </Descriptions.Item>

              <Descriptions.Item label="Chẩn Đoán Tuyến Dưới" span={3}>
                {selectedRecord.referralDiagnosis ? (
                  <span>
                    {selectedRecord.referralIcd10 && <Tag color="blue">{selectedRecord.referralIcd10}</Tag>}
                    {selectedRecord.referralDiagnosis}
                  </span>
                ) : 'Không'}
              </Descriptions.Item>

              <Descriptions.Item label="Chẩn Đoán Xác Định (Ra Viện)" span={3}>
                {selectedRecord.primaryDiagnosis ? (
                  <Text strong style={{ color: '#0284c7' }}>
                    {selectedRecord.primaryIcd10 && <Tag color="blue">{selectedRecord.primaryIcd10}</Tag>}
                    {selectedRecord.primaryDiagnosis}
                  </Text>
                ) : 'Chưa có chẩn đoán xác định'}
              </Descriptions.Item>

              <Descriptions.Item label="Kế Hoạch Điều Trị" span={3}>
                {selectedRecord.treatmentPlan || 'Không có'}
              </Descriptions.Item>

              <Descriptions.Item label="Lời Dặn Bác Sĩ" span={3}>
                {selectedRecord.followUpInstructions || selectedRecord.advice || 'Không có'}
              </Descriptions.Item>

              {selectedRecord.vitalSigns && (
                <Descriptions.Item label="Sinh Hiệu Lâm Sàng" span={3}>
                  <Space wrap>
                    <span>Mạch: <strong>{selectedRecord.vitalSigns.pulse || '--'} bpm</strong></span>
                    <span>Huyết áp: <strong>{selectedRecord.vitalSigns.systolicBp || '--'}/{selectedRecord.vitalSigns.diastolicBp || '--'} mmHg</strong></span>
                    <span>Nhiệt độ: <strong>{selectedRecord.vitalSigns.temperature || '--'} °C</strong></span>
                    <span>SpO2: <strong>{selectedRecord.vitalSigns.spo2 || '--'}%</strong></span>
                    <span>BMI: <strong>{selectedRecord.vitalSigns.bmi || '--'}</strong></span>
                  </Space>
                </Descriptions.Item>
              )}
            </Descriptions>
          </div>
        ) : null}
      </Modal>

      {/* MODAL XÁC NHẬN PHÁT HÀNH */}
      <Modal
        title={
          <Space>
            <ExclamationCircleOutlined style={{ color: '#059669' }} />
            <span>Xác Nhận Phát Hành Bệnh Án</span>
          </Space>
        }
        open={publishModalVisible}
        onCancel={() => setPublishModalVisible(false)}
        onOk={handleConfirmPublish}
        confirmLoading={publishing}
        okText="Xác Nhận Phát Hành"
        cancelText="Để Sau"
        okButtonProps={{ style: { background: '#059669', borderColor: '#059669' } }}
      >
        <Alert
          type="info"
          showIcon
          message="Lưu ý quan trọng trước khi phát hành:"
          description="Sau khi bấm Phát Hành, hồ sơ bệnh án này sẽ CHÍNH THỨC hiển thị trên Cổng Bệnh Nhân. Mọi chỉnh sửa sau đó sẽ tạo phiên bản mới (v+1) để bảo toàn vết y khoa."
          style={{ marginBottom: 16 }}
        />

        {recordToPublish && (
          <Descriptions bordered size="small" column={1}>
            <Descriptions.Item label="Mã Bệnh Án">
              <strong>{recordToPublish.medicalRecordCode || `BA-${recordToPublish.id}`}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="Bệnh Nhân">
              {recordToPublish.profileFullName}
            </Descriptions.Item>
            <Descriptions.Item label="Chuyên Khoa">
              {recordToPublish.departmentName}
            </Descriptions.Item>
            <Descriptions.Item label="Ngày Khám">
              {formatVnDate(recordToPublish.visitDate)}
            </Descriptions.Item>
            <Descriptions.Item label="Chẩn Đoán">
              {recordToPublish.primaryIcd10 && <Tag color="blue">{recordToPublish.primaryIcd10}</Tag>}
              {recordToPublish.primaryDiagnosis || 'Chưa cập nhật'}
            </Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      {/* MODAL THU HỒI / HỦY (VOID) */}
      <Modal
        title={
          <Space>
            <CloseCircleOutlined style={{ color: '#ef4444' }} />
            <span>Thu Hồi / Hủy Bệnh Án (VOID)</span>
          </Space>
        }
        open={voidModalVisible}
        onCancel={() => setVoidModalVisible(false)}
        onOk={handleConfirmVoid}
        confirmLoading={voiding}
        okText="Xác Nhận Thu Hồi"
        cancelText="Đóng"
        okButtonProps={{ danger: true }}
      >
        <Alert
          type="warning"
          showIcon
          message="Hành động thu hồi bệnh án:"
          description="Bệnh án sẽ được chuyển trạng thái VOIDED và ẨN HOÀN TOÀN khỏi cổng bệnh nhân. Bác sĩ cần nhập lý do thu hồi minh bạch để lưu vết kiểm toán."
          style={{ marginBottom: 16 }}
        />

        <div style={{ marginBottom: 12 }}>
          <Text strong>Lý do thu hồi / hủy bệnh án <span style={{ color: 'red' }}>*</span>:</Text>
          <TextArea
            rows={4}
            placeholder="Ví dụ: Nhập nhầm thông tin bệnh nhân, lập sai khoa điều trị, biên bản hội chẩn hủy kết quả..."
            value={voidReason}
            onChange={(e) => setVoidReason(e.target.value)}
            style={{ marginTop: 8 }}
          />
        </div>
      </Modal>
    </div>
  );
};

export default DoctorRecordsPage;

