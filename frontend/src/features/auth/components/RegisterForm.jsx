import React, { useState } from 'react';
import { registerRequest } from '../auth.api.js';

const RegisterForm = () => {
    const [formData, setFormData] = useState({
        fullName: "",
        email: "",
        phone: "",
        password: "",
        verifyPassword: "",
        city: "",
        street: "",
        houseNumber: "",
        apartment: "",
        floor: "",
        entrance: "",
        notes: "",
    });

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        // Check password match
        if (formData.password !== formData.verifyPassword) {
            setError("הסיסמאות אינן תואמות");
            return;
        }

        if (formData.password.length < 8) {
            setError("הסיסמה חייבת להכיל לפחות 8 תווים");
            return;
        }

        setIsLoading(true);

        try {
            const userData = {
                fullName: formData.fullName.trim(),
                email: formData.email.trim(),
                phone: formData.phone.trim(),
                password: formData.password,
                city: formData.city.trim(),
                address: {
                    street: formData.street.trim(),
                    houseNumber: formData.houseNumber.trim(),
                    ...(formData.apartment.trim() && {
                        apartment: formData.apartment.trim()
                    }),
                    ...(formData.floor.trim() && {
                        floor: formData.floor.trim()
                    }),
                    ...(formData.entrance.trim() && {
                        entrance: formData.entrance.trim()
                    }),
                    ...(formData.notes.trim() && {
                        notes: formData.notes.trim()
                    })
                }
            };

            const response = await registerRequest(userData);

            setSuccess(response.message);

        } catch (error) {
            setError(
                error.response?.data?.message ||
                "ההרשמה נכשלה. בבקשה נסו שוב"
            );
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div>
            <h2>יצירת חשבון</h2>

            <form onSubmit={handleSubmit}>
                <div>
                    <input
                        id="fullName"
                        type="text"
                        name="fullName"
                        value={formData.fullName}
                        onChange={handleChange}
                        placeholder="שם מלא"
                        required
                    />

                    <input
                        id="email"
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="אימייל"
                        required
                    />

                    <input
                        id="phone"
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="טלפון"
                        required
                    />

                    <input
                        id="password"
                        type="password"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="הסיסמה שלך"
                        required
                    />

                    <input
                        id="verifyPassword"
                        type="password"
                        name="verifyPassword"
                        value={formData.verifyPassword}
                        onChange={handleChange}
                        placeholder="אימות סיסמה"
                        required
                    />
                </div>

                <div>
                    <input
                        id="city"
                        type="text"
                        name="city"
                        value={formData.city}
                        onChange={handleChange}
                        placeholder="עיר מגורים"
                        required
                    />

                    <input
                        id="street"
                        type="text"
                        name="street"
                        value={formData.street}
                        onChange={handleChange}
                        placeholder="רחוב"
                        required
                    />

                    <input
                        id="houseNumber"
                        type="text"
                        name="houseNumber"
                        value={formData.houseNumber}
                        onChange={handleChange}
                        placeholder="מספר בית"
                        required
                    />

                    <input
                        id="floor"
                        type="text"
                        name="floor"
                        value={formData.floor}
                        onChange={handleChange}
                        placeholder="קומה"
                    />

                    <input
                        id="apartment"
                        type="text"
                        name="apartment"
                        value={formData.apartment}
                        onChange={handleChange}
                        placeholder="דירה"
                    />

                    <input
                        id="entrance"
                        type="text"
                        name="entrance"
                        value={formData.entrance}
                        onChange={handleChange}
                        placeholder="כניסה"
                    />

                    <input
                        id="notes"
                        type="text"
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        placeholder="הערות"
                    />
                </div>

                {error && <p className="error-message">{error}</p>}

                {success && <p className="success-message">{success}</p>}

                <button type="submit" disabled={isLoading}>
                    {isLoading ? "טוען הרשמה..." : "הרשמה"}
                </button>
            </form>
        </div>
    );
};

export default RegisterForm;