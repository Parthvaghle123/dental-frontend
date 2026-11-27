import Cookies from "js-cookie";
import { useState, useEffect } from "react";

/**
 * useFeatureAccess હૂક
 * આ હૂક વપરાશકર્તાના સબ્સ્ક્રિપ્શન પ્લાન અને તેના એલોકેટેડ ફીચર્સ (allowed_features)
 * ના આધારે યુઝર ઈન્ટરફેસ (UI) ના એલિમેન્ટ્સ બતાવવા કે છુપાવવા માટે મદદ કરે છે.
 */
export const useFeatureAccess = () => {
  const [role, setRole] = useState("");
  const [features, setFeatures] = useState([]);

  useEffect(() => {
    // કૂકીઝમાંથી યુઝર રોલ મેળવો
    const userRole = Cookies.get("user_role") || "";

    // allowed_features એરે મેળવો અને તેને જેસન (JSON) માંથી પાર્સ કરો
    let userFeatures = [];
    try {
      const featuresCookie = Cookies.get("allowed_features");
      if (featuresCookie) {
        userFeatures = JSON.parse(featuresCookie);
      }
    } catch (e) {
      console.error("Failed to parse features", e);
    }

    setRole(userRole);
    setFeatures(userFeatures);
  }, []);

  /**
   * hasAccess ફંક્શન
   * ચેક કરે છે કે આપેલ ફીચરની એક્સેસ વપરાશકર્તા પાસે છે કે નહીં.
   * 
   * @param {string} featureName - ચેક કરવા માટેનું ફીચરનું નામ
   * @returns {boolean} - જો એક્સેસ હોય તો true, અન્યથા false
   */
  const hasAccess = (featureName) => {
    // MAIN_ADMIN બધી જ લિમિટ્સ બાયપાસ કરે છે
    if (role?.toUpperCase() === "MAIN_ADMIN") return true;

    // ડાયનેમિકલી ફીચર ચેક કરો
    return features.includes(featureName);
  };

  return { hasAccess, role, features };
};
