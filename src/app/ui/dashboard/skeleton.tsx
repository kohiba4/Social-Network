import React from 'react';

interface SkeletonProps {
    className?: string;
}

export function Skeleton({ className = "" }: SkeletonProps) {
    return (
        <div 
            className={`animate-pulse bg-gray-300 dark:bg-gray-700 rounded ${className}`}
            style={{ height: '1rem' }} // Default height
        />
    );
}

export function SVGSkeleton({ className = "" }: SkeletonProps) {
    return (
        <div 
            className={`animate-pulse bg-gray-300 dark:bg-gray-700 rounded ${className}`}
        />
    );
}