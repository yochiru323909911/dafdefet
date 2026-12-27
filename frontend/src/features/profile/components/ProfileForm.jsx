
import { useState } from "react";
import "../profile.css";

const ProfileForm = ({
    initialData,
    onSubmit,
    onCancel,
    isUpdating
}) => {

    const [formData, setFormData] = useState({
        fullName: initialData.fullName || "",
        phone: initialData.phone || "",
        city: initialData.city || "",
        address: {
            street: initialData.address?.street || "",
            houseNumber: initialData.address?.houseNumber || ""
        }
    });

    const handleChange = (e) => {
        const { name, value } = e.target;

        if (name === "street" || name === "houseNumber") {
            setFormData(prev => ({
                ...prev,
                address: {
                    ...prev.address,
                    [name]: value
                }
            }));
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        onSubmit(formData);
    };

    return (
        <form
            className="profile-form"
            onSubmit={handleSubmit}
        >

            <label>
                שם מלא
                <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    required
                />
            </label>

            <label>
                טלפון
                <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                />
            </label>

            <label>
                עיר
                <input
                    type="text"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                />
            </label>

            <label>
                רחוב
                <input
                    type="text"
                    name="street"
                    value={formData.address.street}
                    onChange={handleChange}
                />
            </label>

            <label>
                מספר בית
                <input
                    type="text"
                    name="houseNumber"
                    value={formData.address.houseNumber}
                    onChange={handleChange}
                />
            </label>

            <div className="profile-form-actions">

                <button
                    type="submit"
                    disabled={isUpdating}
                >
                    {isUpdating ? "מעדכן..." : "שמירת שינויים"}
                </button>

                <button
                    type="button"
                    onClick={onCancel}
                    disabled={isUpdating}
                >
                    ביטול
                </button>

            </div>

        </form>
    );
};

export default ProfileForm;
