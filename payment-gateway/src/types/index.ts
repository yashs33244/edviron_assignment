export interface PaymentRequest {
    school_id: string;
    amount: string;
    callback_url: string;
    sign: string;
}

export interface PaymentSession {
    collect_request_id: string;
    school_id: string;
    amount: string;
    callback_url: string;
    status: 'pending' | 'success' | 'failed';
    otp?: string;
    createdAt: Date;
    completedAt?: Date;
}

export interface PaymentStatusResponse {
    collect_request_id: string;
    status: 'PENDING' | 'SUCCESS' | 'FAILED';
    amount: string;
    details: Record<string, any>;
}

