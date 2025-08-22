import { Suspense } from "react";
import FuzzyText from "../components/ui/FuzzyText";

function FallbackText() {
    return (
        <div className="text-center">
            <h1 className="text-6xl font-bold text-gray-800 dark:text-white mb-4">404</h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8">Page Not Found</p>
            <a
                href="/dashboard"
                className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
            >
                Go Home
            </a>
        </div>
    );
}

export default function NotFound() {
    return (
        <div className="flex flex-col items-center justify-center h-screen bg-gray-50 dark:bg-gray-900">
            <Suspense fallback={<FallbackText />}>
                <div className="text-center space-y-10">
                    <FuzzyText
                        baseIntensity={0.2}
                        hoverIntensity={0.5}
                        enableHover={true}
                        fontSize="4rem"
                        color="#374151"
                    >
                        404 - Page Not Found
                    </FuzzyText>
                    <a
                        href="/dashboard"
                        className="px-6 py-3 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                    >
                        Back to home
                    </a>
                </div>
            </Suspense>
        </div>
    );
}
