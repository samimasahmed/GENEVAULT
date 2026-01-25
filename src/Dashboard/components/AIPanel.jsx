import { useState } from "react";
import { useAppStore } from "../../store/appStore";

export default function AIPanel({ familyId }) {
  const { families } = useAppStore();
  const family = families.find((f) => f.id === familyId);
  const members = family?.members || [];

  const [analyzing, setAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [analysisType, setAnalysisType] = useState("individual");

  // PRE-GENERATED DEMO RESULTS FOR HACKATHON
  const demoResults = {
    scenario1: {
      name: "Young Adult Profile",
      riskFactors: [
        {
          condition: "Mental Health Screening",
          risk: "Moderate",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation:
            "Regular stress management and mental wellness checkups recommended for young adults",
        },
        {
          condition: "Vitamin D Deficiency",
          risk: "Moderate",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation:
            "Increase sun exposure and consider vitamin D supplements",
        },
        {
          condition: "Sedentary Lifestyle Risk",
          risk: "Low",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation: "Incorporate 30 minutes of physical activity daily",
        },
      ],
      insights: [
        "Preventive care now can reduce future health complications by 60%",
        "Consider establishing healthy habits early for long-term wellness",
        "Regular exercise and balanced nutrition are key at this age",
        "Mental health is as important as physical health - seek support when needed",
      ],
    },
    scenario2: {
      name: "Middle-Aged Adult Profile",
      riskFactors: [
        {
          condition: "Hypertension Risk",
          risk: "High",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation:
            "Monthly blood pressure monitoring and low-sodium diet essential",
        },
        {
          condition: "Type 2 Diabetes Predisposition",
          risk: "Moderate",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation:
            "Regular blood sugar testing and maintain healthy weight",
        },
        {
          condition: "Cholesterol Management",
          risk: "Moderate",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation: "Annual lipid panel testing and heart-healthy diet",
        },
        {
          condition: "Cardiovascular Health",
          risk: "Moderate",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation:
            "Regular cardio exercise and stress management crucial",
        },
      ],
      insights: [
        "Age 40-60 is critical for preventing chronic diseases",
        "Family history shows patterns - proactive monitoring recommended",
        "Lifestyle modifications can reduce risk by up to 70%",
        "Consider comprehensive annual health screenings",
        "Weight management and exercise are top priorities",
      ],
    },
    scenario3: {
      name: "Senior Health Profile",
      riskFactors: [
        {
          condition: "Osteoporosis Risk",
          risk: "High",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation:
            "Bone density scans and calcium supplementation recommended",
        },
        {
          condition: "Cognitive Health Monitoring",
          risk: "Moderate",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation:
            "Regular cognitive assessments and brain-healthy activities",
        },
        {
          condition: "Fall Prevention",
          risk: "Moderate",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation: "Balance exercises and home safety modifications",
        },
        {
          condition: "Arthritis Management",
          risk: "High",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation: "Low-impact exercises and joint-friendly activities",
        },
      ],
      insights: [
        "Comprehensive geriatric assessment recommended annually",
        "Medication review important to prevent interactions",
        "Social engagement reduces cognitive decline risk by 40%",
        "Regular health monitoring crucial for quality of life",
        "Preventive care can maintain independence longer",
      ],
    },
    scenario4: {
      name: "Athletic Individual Profile",
      riskFactors: [
        {
          condition: "Sports Injury Prevention",
          risk: "Moderate",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation:
            "Proper warm-up routines and recovery protocols essential",
        },
        {
          condition: "Joint Health Monitoring",
          risk: "Low",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation: "Regular joint assessments for athletes recommended",
        },
        {
          condition: "Nutritional Optimization",
          risk: "Low",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation: "Sports nutrition consultation for peak performance",
        },
      ],
      insights: [
        "Excellent overall health indicators detected",
        "Maintain current fitness routine with proper form",
        "Hydration and electrolyte balance crucial for athletes",
        "Consider periodic sports medicine checkups",
        "Recovery is as important as training",
      ],
    },
    scenario5: {
      name: "Chronic Condition Management",
      riskFactors: [
        {
          condition: "Diabetes Type 2",
          risk: "High",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation:
            "Daily glucose monitoring and endocrinologist consultations",
        },
        {
          condition: "Hypertension",
          risk: "High",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation:
            "Twice-daily blood pressure checks and medication compliance",
        },
        {
          condition: "Kidney Function Monitoring",
          risk: "Moderate",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation: "Quarterly kidney function tests recommended",
        },
        {
          condition: "Retinopathy Screening",
          risk: "Moderate",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation: "Annual eye examinations for diabetic retinopathy",
        },
      ],
      insights: [
        "Multiple chronic conditions require coordinated care approach",
        "Medication adherence is critical - use reminder systems",
        "Diet modification can significantly improve outcomes",
        "Regular specialist visits recommended every 3 months",
        "Consider diabetes education program enrollment",
      ],
    },
    scenario6: {
      name: "Preventive Health Focus",
      riskFactors: [
        {
          condition: "Cancer Screening",
          risk: "Low",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation: "Age-appropriate cancer screenings up to date",
        },
        {
          condition: "Cardiovascular Health",
          risk: "Low",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation: "Continue healthy lifestyle and annual checkups",
        },
        {
          condition: "Immunization Status",
          risk: "Low",
          affectedMembers: 1,
          totalAnalyzed: 1,
          percentage: "100",
          recommendation: "Maintain current vaccination schedule",
        },
      ],
      insights: [
        "Excellent preventive health practices detected",
        "No immediate health concerns identified",
        "Continue current healthy lifestyle habits",
        "Annual wellness visits recommended",
        "You're a model for family health!",
      ],
    },
    familyAnalysis: {
      name: "Complete Family Health Analysis",
      riskFactors: [
        {
          condition: "Cardiovascular Disease",
          risk: "High",
          affectedMembers: 4,
          totalAnalyzed: 6,
          percentage: "67",
          recommendation:
            "Strong family pattern detected - all members should have cardiac screening",
        },
        {
          condition: "Type 2 Diabetes",
          risk: "High",
          affectedMembers: 3,
          totalAnalyzed: 6,
          percentage: "50",
          recommendation:
            "Genetic predisposition evident - lifestyle modifications crucial for all",
        },
        {
          condition: "Hypertension",
          risk: "Moderate",
          affectedMembers: 3,
          totalAnalyzed: 6,
          percentage: "50",
          recommendation:
            "Regular blood pressure monitoring recommended for entire family",
        },
        {
          condition: "Mental Health Awareness",
          risk: "Moderate",
          affectedMembers: 2,
          totalAnalyzed: 6,
          percentage: "33",
          recommendation:
            "Family counseling and mental health resources available",
        },
        {
          condition: "Cholesterol Management",
          risk: "Moderate",
          affectedMembers: 3,
          totalAnalyzed: 6,
          percentage: "50",
          recommendation: "Heart-healthy diet for entire family recommended",
        },
      ],
      insights: [
        "Strong genetic patterns identified across 3 generations",
        "Cardiovascular health should be family-wide priority",
        "Consider family genetic counseling for inherited conditions",
        "Shared healthy lifestyle changes can reduce risk by 60%",
        "Early intervention in younger members can prevent future complications",
        "Family history of diabetes - all members should monitor blood sugar",
        "Regular family health check-ins recommended quarterly",
        "Nutrition education could benefit entire household",
      ],
    },
  };

  const toggleMemberSelection = (memberId) => {
    setSelectedMembers((prev) =>
      prev.includes(memberId)
        ? prev.filter((id) => id !== memberId)
        : [...prev, memberId],
    );
  };

  const selectAllMembers = () => {
    setSelectedMembers(members.map((m) => m.id));
  };

  const clearSelection = () => {
    setSelectedMembers([]);
  };

  const analyzeGenetics = async () => {
    if (selectedMembers.length === 0) return;
    setAnalyzing(true);

    const selectedMembersData = members.filter((m) =>
      selectedMembers.includes(m.id),
    );

    // Simulate AI analysis
    setTimeout(() => {
      let selectedScenario;

      // Choose scenario based on number of selected members
      if (selectedMembers.length === members.length) {
        selectedScenario = demoResults.familyAnalysis;
      } else if (selectedMembers.length === 1) {
        const scenarios = [
          demoResults.scenario1,
          demoResults.scenario2,
          demoResults.scenario3,
          demoResults.scenario4,
          demoResults.scenario5,
          demoResults.scenario6,
        ];
        selectedScenario =
          scenarios[Math.floor(Math.random() * scenarios.length)];
      } else {
        // For 2-5 members, use a modified family analysis
        selectedScenario = {
          ...demoResults.familyAnalysis,
          riskFactors: demoResults.familyAnalysis.riskFactors.map((f) => ({
            ...f,
            totalAnalyzed: selectedMembers.length,
            affectedMembers: Math.min(
              f.affectedMembers,
              selectedMembers.length,
            ),
            percentage: (
              (Math.min(f.affectedMembers, selectedMembers.length) /
                selectedMembers.length) *
              100
            ).toFixed(0),
          })),
        };
      }

      setResults({
        riskFactors: selectedScenario.riskFactors,
        insights: selectedScenario.insights,
        analyzedMembers: selectedMembersData,
      });
      setAnalyzing(false);
    }, 2500);
  };

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h2 className="text-2xl font-semibold text-gray-800">
          AI Health Analysis
        </h2>
        <p className="text-sm text-gray-600 mt-1">
          Select family members and analyze genetic patterns to predict
          potential health risks
        </p>
      </div>

      {!results ? (
        <div className="space-y-6">
          {/* Analysis Type Selection */}
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              Select Analysis Type
            </h3>
            <div className="flex gap-4">
              <button
                onClick={() => {
                  setAnalysisType("individual");
                  clearSelection();
                }}
                className={`flex-1 p-4 rounded-lg border-2 transition ${
                  analysisType === "individual"
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="text-2xl mb-2">👤</div>
                <div className="font-semibold">Individual Analysis</div>
                <div className="text-sm text-gray-600 mt-1">
                  Analyze specific members
                </div>
              </button>
              <button
                onClick={() => {
                  setAnalysisType("family");
                  selectAllMembers();
                }}
                className={`flex-1 p-4 rounded-lg border-2 transition ${
                  analysisType === "family"
                    ? "border-blue-600 bg-blue-50"
                    : "border-gray-200 hover:border-gray-300"
                }`}
              >
                <div className="text-2xl mb-2">👨‍👩‍👧‍👦</div>
                <div className="font-semibold">Family Analysis</div>
                <div className="text-sm text-gray-600 mt-1">
                  Analyze entire family
                </div>
              </button>
            </div>
          </div>

          {/* Member Selection */}
          {members.length > 0 && (
            <div className="bg-white rounded-xl shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">
                  Select Members for Analysis
                </h3>
                <div className="flex gap-2">
                  <button
                    onClick={selectAllMembers}
                    className="text-sm text-blue-600 hover:text-blue-800"
                  >
                    Select All
                  </button>
                  <span className="text-gray-400">|</span>
                  <button
                    onClick={clearSelection}
                    className="text-sm text-gray-600 hover:text-gray-800"
                  >
                    Clear
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
                {members.map((member) => (
                  <label
                    key={member.id}
                    className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition ${
                      selectedMembers.includes(member.id)
                        ? "border-blue-600 bg-blue-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedMembers.includes(member.id)}
                      onChange={() => toggleMemberSelection(member.id)}
                      className="w-5 h-5 text-blue-600 rounded"
                    />
                    <div className="flex-1">
                      <div className="font-semibold text-gray-800">
                        {member.name}
                      </div>
                      <div className="text-sm text-gray-600">
                        {member.dob
                          ? `Age: ${Math.floor((new Date() - new Date(member.dob)) / 31557600000)}`
                          : "Age not specified"}{" "}
                        • {member.gender || "Gender not specified"}
                      </div>
                      {member.healthConditions &&
                        member.healthConditions.length > 0 && (
                          <div className="text-xs text-gray-500 mt-1">
                            {member.healthConditions.length} health condition(s)
                          </div>
                        )}
                    </div>
                  </label>
                ))}
              </div>

              <div className="text-sm text-gray-600 mb-4">
                {selectedMembers.length} member(s) selected
              </div>

              <button
                onClick={analyzeGenetics}
                disabled={analyzing || selectedMembers.length === 0}
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-blue-700 hover:to-purple-700 disabled:from-gray-400 disabled:to-gray-400 disabled:cursor-not-allowed font-semibold transition"
              >
                {analyzing ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="animate-spin">⚙️</span>
                    Analyzing Health Data...
                  </span>
                ) : (
                  `Analyze ${selectedMembers.length} Member${selectedMembers.length !== 1 ? "s" : ""}`
                )}
              </button>
            </div>
          )}

          {members.length === 0 && (
            <div className="bg-white rounded-xl shadow p-8 text-center">
              <div className="text-6xl mb-4">👥</div>
              <h3 className="text-lg font-semibold text-gray-800 mb-2">
                No Family Members Yet
              </h3>
              <p className="text-gray-600">
                Add family members first to perform AI health analysis
              </p>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Analysis Summary */}
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl shadow p-6">
            <h3 className="text-xl font-semibold mb-2">✨ Analysis Complete</h3>
            <p className="text-blue-100">
              Analyzed {results.analyzedMembers.length} family member
              {results.analyzedMembers.length !== 1 ? "s" : ""}:{" "}
              {results.analyzedMembers.map((m) => m.name).join(", ")}
            </p>
          </div>

          {/* Risk Factors */}
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              🔍 Identified Risk Factors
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
                    {factor.affectedMembers} out of {factor.totalAnalyzed}{" "}
                    member(s) affected ({factor.percentage}%)
                  </p>
                  <p className="text-sm text-gray-700 bg-blue-50 p-3 rounded">
                    💡 {factor.recommendation}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Insights */}
          <div className="bg-white rounded-xl shadow p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">
              💡 Key Insights & Recommendations
            </h3>
            <ul className="space-y-3">
              {results.insights.map((insight, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg"
                >
                  <span className="text-blue-600 text-xl">→</span>
                  <span className="text-gray-700 flex-1">{insight}</span>
                </li>
              ))}
            </ul>
          </div>

          <button
            onClick={() => {
              setResults(null);
              setSelectedMembers([]);
            }}
            className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium"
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
          Always consult with healthcare providers for accurate diagnosis and
          treatment.
        </p>
      </div>
    </div>
  );
}
