
import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { addressSuggestionsRequest, registerRequest } from "../auth.api.js";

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
    const [addressSuggestions, setAddressSuggestions] = useState([]);
    const [activeAddressField, setActiveAddressField] = useState("");
    const addressSuggestionsCache = useRef(new Map());

    useEffect(() => {
        if (activeAddressField !== "city" && activeAddressField !== "street") {
            setAddressSuggestions([]);
            return;
        }

        const text = activeAddressField === "city"
            ? formData.city.trim()
            : formData.street.trim();
        const minimumLength = activeAddressField === "city" ? 2 : 3;
        if (text.length < minimumLength) {
            setAddressSuggestions([]);
            return;
        }

        const cacheKey = JSON.stringify({
            field: activeAddressField,
            text,
            city: activeAddressField === "street" ? formData.city.trim() : ""
        });
        const cachedSuggestions = addressSuggestionsCache.current.get(cacheKey);
        if (cachedSuggestions) {
            setAddressSuggestions(cachedSuggestions);
            return;
        }

        setAddressSuggestions([]);
        const controller = new AbortController();
        const timeoutId = window.setTimeout(async () => {
            try {
                const response = await addressSuggestionsRequest(text, {
                    city: activeAddressField === "street" ? formData.city.trim() : "",
                    field: activeAddressField,
                    signal: controller.signal
                });
                const suggestions = response.suggestions || [];
                addressSuggestionsCache.current.set(cacheKey, suggestions);
                setAddressSuggestions(suggestions);
            } catch {
                if (!controller.signal.aborted) {
                    setAddressSuggestions([]);
                }
            }
        }, 150);

        return () => {
            controller.abort();
            window.clearTimeout(timeoutId);
        };
    }, [activeAddressField, formData.city, formData.street]);

    const selectAddressSuggestion = (suggestion) => {
        if (activeAddressField === "city") {
            setFormData((prev) => ({
                ...prev,
                city: suggestion.city,
                ...(prev.city.trim() !== suggestion.city
                    ? { street: "", houseNumber: "" }
                    : {})
            }));
        } else {
            setFormData((prev) => ({
                ...prev,
                city: suggestion.city,
                street: suggestion.street
            }));
        }
        setAddressSuggestions([]);
    };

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
        <section className="register-content">

            <div className="register-section-header">
                <h2>יצירת חשבון חדש</h2>
                <p>מלאו את הפרטים כדי להצטרף אלינו</p>
            </div>

            <form className="register-form" onSubmit={handleSubmit}>

                {/* Personal details */}
                <div className="register-form-section">
                    <h3>פרטים אישיים</h3>

                    <div className="register-fields">

                        <div className="register-field">
                            <label htmlFor="fullName">שם מלא</label>
                            <input
                                id="fullName"
                                type="text"
                                name="fullName"
                                value={formData.fullName}
                                onChange={handleChange}
                                placeholder="הזינו שם מלא"
                                required
                            />
                        </div>

                        <div className="register-field">
                            <label htmlFor="email">כתובת אימייל</label>
                            <input
                                id="email"
                                type="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                placeholder="הזינו כתובת אימייל"
                                required
                            />
                        </div>

                        <div className="register-field">
                            <label htmlFor="phone">טלפון</label>
                            <input
                                id="phone"
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                placeholder="הזינו מספר טלפון"
                                required
                            />
                        </div>

                    </div>
                </div>

                {/* Password details */}
                <div className="register-form-section">
                    <h3>פרטי התחברות</h3>

                    <div className="register-fields">

                        <div className="register-field">
                            <label htmlFor="password">סיסמה</label>
                            <input
                                id="password"
                                type="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                placeholder="לפחות 8 תווים"
                                required
                            />
                        </div>

                        <div className="register-field">
                            <label htmlFor="verifyPassword">אימות סיסמה</label>
                            <input
                                id="verifyPassword"
                                type="password"
                                name="verifyPassword"
                                value={formData.verifyPassword}
                                onChange={handleChange}
                                placeholder="הקלידו את הסיסמה שוב"
                                required
                            />
                        </div>

                    </div>
                </div>

                {/* Address details */}
                <div className="register-form-section">
                    <h3>כתובת</h3>

                    <div className="register-fields">

                        <div className="register-field address-autocomplete-anchor">
                            <label htmlFor="city">עיר</label>
                            <input
                                id="city"
                                type="text"
                                name="city"
                                value={formData.city}
                                onChange={handleChange}
                                onFocus={() => setActiveAddressField("city")}
                                onBlur={() => setActiveAddressField("")}
                                placeholder="עיר מגורים"
                                required
                            />
                            {activeAddressField === "city" && addressSuggestions.length > 0 && (
                                <div className="address-suggestions-list" role="listbox" aria-label="הצעות עיר">
                                    {addressSuggestions.map((suggestion, index) => (
                                        <button
                                            type="button"
                                            role="option"
                                            aria-selected="false"
                                            key={`${suggestion.city}-${index}`}
                                            onMouseDown={(event) => event.preventDefault()}
                                            onClick={() => selectAddressSuggestion(suggestion)}
                                        >
                                            {suggestion.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="register-field address-autocomplete-anchor">
                            <label htmlFor="street">רחוב</label>
                            <input
                                id="street"
                                type="text"
                                name="street"
                                value={formData.street}
                                onChange={handleChange}
                                onFocus={() => setActiveAddressField("street")}
                                onBlur={() => setActiveAddressField("")}
                                placeholder="שם הרחוב"
                                required
                            />
                            {activeAddressField === "street" && addressSuggestions.length > 0 && (
                                <div className="address-suggestions-list" role="listbox" aria-label="הצעות רחוב">
                                    {addressSuggestions.map((suggestion, index) => (
                                        <button
                                            type="button"
                                            role="option"
                                            aria-selected="false"
                                            key={`${suggestion.street}-${index}`}
                                            onMouseDown={(event) => event.preventDefault()}
                                            onClick={() => selectAddressSuggestion(suggestion)}
                                        >
                                            {suggestion.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="register-field">
                            <label htmlFor="houseNumber">מספר בית</label>
                            <input
                                id="houseNumber"
                                type="text"
                                name="houseNumber"
                                value={formData.houseNumber}
                                onChange={handleChange}
                                placeholder="מספר בית"
                                required
                            />
                        </div>

                        <div className="register-field">
                            <label htmlFor="apartment">דירה</label>
                            <input
                                id="apartment"
                                type="text"
                                name="apartment"
                                value={formData.apartment}
                                onChange={handleChange}
                                placeholder="מספר דירה"
                            />
                        </div>

                        <div className="register-field">
                            <label htmlFor="floor">קומה</label>
                            <input
                                id="floor"
                                type="text"
                                name="floor"
                                value={formData.floor}
                                onChange={handleChange}
                                placeholder="קומה"
                            />
                        </div>

                        <div className="register-field">
                            <label htmlFor="entrance">כניסה</label>
                            <input
                                id="entrance"
                                type="text"
                                name="entrance"
                                value={formData.entrance}
                                onChange={handleChange}
                                placeholder="מספר כניסה"
                            />
                        </div>

                        <div className="register-field register-field-full">
                            <label htmlFor="notes">הערות</label>
                            <input
                                id="notes"
                                type="text"
                                name="notes"
                                value={formData.notes}
                                onChange={handleChange}
                                placeholder="הערות נוספות (לא חובה)"
                            />
                        </div>

                    </div>
                </div>

                {/* Feedback */}
                {error && (
                    <p className="error-message" role="alert">
                        {error}
                    </p>
                )}

                {success && (
                    <p className="success-message" role="status">
                        {success}
                    </p>
                )}

                {/* Submit */}
                <div className="register-form-actions">
                    <button type="submit" disabled={isLoading}>
                        {isLoading ? "יוצר חשבון..." : "יצירת חשבון"}
                    </button>
                </div>

            </form>

            <div className="register-login-link">
                כבר יש לכם חשבון?{" "}
                <Link to="/login">התחברות</Link>
            </div>

        </section>
    );
};

export default RegisterForm;
