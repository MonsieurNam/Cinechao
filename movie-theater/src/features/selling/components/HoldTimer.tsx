// src/features/selling/components/HoldTimer.tsx

import React, { useState, useEffect } from 'react';
import { useAppSelector, useAppDispatch } from '@/app/hooks';
import { resetSellingFlow } from '../sellingSlice';
import { useNavigate } from 'react-router-dom';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faClock } from '@fortawesome/free-solid-svg-icons';

const HoldTimer: React.FC = () => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const holdExpiresAt = useAppSelector((state) => state.selling.holdExpiresAt);
    const [timeLeft, setTimeLeft] = useState<number | null>(null);

    useEffect(() => {
        if (!holdExpiresAt) {
            setTimeLeft(null);
            return;
        }

        const calculateTimeLeft = () => {
            const expirationTime = new Date(holdExpiresAt).getTime();
            const now = new Date().getTime();
            const difference = expirationTime - now;

            return difference > 0 ? Math.floor(difference / 1000) : 0;
        };

        setTimeLeft(calculateTimeLeft());

        const timer = setInterval(() => {
            const newTimeLeft = calculateTimeLeft();
            setTimeLeft(newTimeLeft);

            if (newTimeLeft <= 0) {
                clearInterval(timer);
                // Xử lý khi hết giờ
                alert("Thời gian giữ ghế đã hết. Vui lòng thực hiện lại giao dịch.");
                dispatch(resetSellingFlow());
                navigate('/app/employee/dashboard', { replace: true });
            }
        }, 1000);

        // Cleanup function
        return () => clearInterval(timer);
    }, [holdExpiresAt, dispatch, navigate]);

    if (timeLeft === null || timeLeft <= 0) {
        return null;
    }

    const minutes = Math.floor(timeLeft / 60);
    const seconds = timeLeft % 60;

    return (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-bold py-3 px-6 rounded-full shadow-lg flex items-center animate-pulse">
            <FontAwesomeIcon icon={faClock} className="mr-3" />
            <span>
                Ghế sẽ được giữ trong: {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </span>
        </div>
    );
};

export default HoldTimer;