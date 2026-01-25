import { useState } from "react";
import { useAppStore } from "../../store/appStore";

export default function AIPanel({ familyId }) {
  const { families } = useAppStore();
  const family = families.find((f) => f.id === familyId);
  const members = family?.members || [];

  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);

  const analyzeGenetics = () => {
    setAnalyzing(true);

    // Simulate AI analysis
    setTimeout(() => {
      setResults({
        riskFactors: [
          {
            condition: "Type 2 Diabetes",
            risk: "Moderate",
            affectedMembers: 2,
            recommendation: "Regular blood sugar monitoring recommended",
          },
          {
            condition: "Cardiovascular Disease",
            risk: "Low",
            affectedMembers: 1,
            recommendation: "Maintain healthy lifestyle",
          },
          {
            condition: "Hypertension",
            risk: "High",
            affectedMembers: 3,
            recommendation: "Regular blood pressure checks advised",
          },
        ],
        insights: [
          "Multiple family members show similar health patterns",
          "Consider genetic testing for diabetes predisposition",
          "Healthy lifestyle interventions recommended for all members",
        ],
      });
      setAnalyzing(false);
    }, 2000);
  };

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">
          AI Health Predictions
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Analyze genetic patterns and predict potential health risks
        </p>
      </div>

      {!results && (
        <div className="bg-white rounded-xl shadow p-8 text-center">
          <div className="w-20 h-20 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="text-3xl">🤖</span>
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-2">
            AI-Powered Genetic Analysis
          </h3>
          <p className="text-gray-600 mb-6">
            Analyze {members.length} family member
            {members.length !== 1 ? "s" : ""} to identify potential genetic
            health risks and patterns.
          </p>
          <button
            onClick={analyzeGenetics}
            disabled={analyzing || members.length === 0}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {analyzing ? "Analyzing..." : "Start Analysis"}
          </button>
          {members.length === 0 && (
            <p className="text-sm text-red-600 mt-4">
              Add family members first to perform analysis
            </p>
          )}
        </div>
      )}

      {results && (
        <div className="space-y-6">
          {/* Risk Factors */}
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Identified Risk Factors
            </h3>
            <div className="space-y-3">
              {results.riskFactors.map((factor, index) => (
                <div
                  key={index}
                  className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-gray-800">
                      {factor.condition}
                    </h4>
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${
                        factor.risk === "High"
                          ? "bg-red-100 text-red-800"
                          : factor.risk === "Moderate"
                            ? "bg-yellow-100 text-yellow-800"
                            : "bg-green-100 text-green-800"
                      }`}
                    >
                      {factor.risk} Risk
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-2">
                    {factor.affectedMembers} family member(s) affected
                  </p>
                  <p className="text-sm text-gray-700 bg-blue-50 p-2 rounded">
                    💡 {factor.recommendation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Insights */}
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Key Insights
            </h3>
            <ul className="space-y-2">
              {results.insights.map((insight, index) => (
                <li key={index} className="flex items-start gap-2">
                  <span className="text-blue-600 mt-1">•</span>
                  <span className="text-gray-700">{insight}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            onClick={() => setResults(null)}
            className="text-blue-600 hover:text-blue-800"
          >
            ← Run New Analysis
          </button>
        </div>
      )}

      {/* Disclaimer */}
      <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <p className="text-sm text-yellow-800">
          ⚠️ <strong>Disclaimer:</strong> This AI analysis is for informational
          purposes only and should not replace professional medical advice.
          Consult with healthcare providers for accurate diagnosis and
          treatment.
        </p>
      </div>
    </div>
  );
}
