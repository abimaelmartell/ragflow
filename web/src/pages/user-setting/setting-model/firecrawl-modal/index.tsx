import type { IModalManagerChildrenProps } from '@/components/modal-manager';
import { LLMFactory } from '@/constants/llm';
import { useTranslate } from '@/hooks/common-hooks';
import type { IAddLlmRequestBody } from '@/interfaces/request/llm';
import { Form, Input, Modal, InputNumber } from 'antd';
import { useEffect } from 'react';

interface IProps extends Omit<IModalManagerChildrenProps, 'showModal'> {
  loading: boolean;
  initialValue: string;
  llmFactory: string;
  editMode?: boolean;
  onOk: (postBody: IAddLlmRequestBody) => void;
  showModal?(): void;
}

type FieldType = IAddLlmRequestBody & {
  base_url?: string;
  timeout?: number;
  rate_limit_retry_delay?: number;
};

const FirecrawlModal = ({
  visible,
  hideModal,
  loading,
  initialValue,
  llmFactory,
  editMode = false,
  onOk,
}: IProps) => {
  const [form] = Form.useForm();
  const { t } = useTranslate('setting');

  const handleOk = async () => {
    const values = await form.validateFields();

    const data = {
      ...values,
      llm_factory: llmFactory,
      model_type: "data_source",
      llm_name: "firecrawl",
      api_base: values.base_url || "https://api.firecrawl.dev/v1",
    };

    return onOk(data);
  };

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key === 'Enter') {
      await handleOk();
    }
  };

  useEffect(() => {
    if (visible) {
      form.setFieldsValue({
        api_key: initialValue,
        base_url: 'https://api.firecrawl.dev/v1',
        timeout: 300,
        rate_limit_retry_delay: 60,
        max_tokens: 8192,
      });
    }
  }, [visible, initialValue, form]);

  return (
    <Modal
      title={`${editMode ? t('edit', { keyPrefix: 'common' }) : t('add', { keyPrefix: 'common' })} ${LLMFactory.Firecrawl}`}
      open={visible}
      onOk={handleOk}
      onCancel={hideModal}
      confirmLoading={loading}
      width={600}
    >
      <Form
        form={form}
        name="firecrawl-config"
        labelCol={{ span: 8 }}
        wrapperCol={{ span: 16 }}
        autoComplete="off"
        onKeyDown={handleKeyDown}
      >
        <Form.Item<FieldType>
          label="API Key"
          name="api_key"
          rules={[
            { required: true, message: 'Please input Firecrawl API key!' },
            {
              min: 10,
              message: 'API key must be at least 10 characters long',
            },
          ]}
        >
          <Input.Password placeholder="Enter your Firecrawl API key" />
        </Form.Item>

        <Form.Item<FieldType>
          label="Base URL"
          name="base_url"
          rules={[
            { required: true, message: 'Please input base URL!' },
            {
              pattern: /^https?:\/\/.+/,
              message: 'Please enter a valid URL starting with http:// or https://',
            },
          ]}
        >
          <Input placeholder="https://api.firecrawl.dev/v1" />
        </Form.Item>

        <Form.Item<FieldType>
          label="Timeout (seconds)"
          name="timeout"
          rules={[
            { required: true, message: 'Please input timeout!' },
            { type: 'number', min: 30, max: 600, message: 'Timeout must be between 30 and 600 seconds' },
          ]}
        >
          <InputNumber
            style={{ width: '100%' }}
            placeholder="300"
            min={30}
            max={600}
          />
        </Form.Item>

        <Form.Item<FieldType>
          label="Rate Limit Retry Delay (seconds)"
          name="rate_limit_retry_delay"
          rules={[
            { required: true, message: 'Please input retry delay!' },
            { type: 'number', min: 10, max: 300, message: 'Retry delay must be between 10 and 300 seconds' },
          ]}
        >
          <InputNumber
            style={{ width: '100%' }}
            placeholder="60"
            min={10}
            max={300}
          />
        </Form.Item>

        <Form.Item<FieldType>
          label="Max Tokens"
          name="max_tokens"
          rules={[
            { required: true, message: 'Please input max tokens!' },
            { type: 'number', min: 1, message: 'Max tokens must be at least 1' },
          ]}
        >
          <InputNumber
            style={{ width: '100%' }}
            placeholder="8192"
            min={1}
          />
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default FirecrawlModal;
