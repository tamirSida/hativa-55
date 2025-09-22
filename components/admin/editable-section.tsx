'use client';

import React, { useState, ReactNode } from 'react';
import { useAdmin } from '@/lib/cms/admin-context';

interface EditableSectionProps {
  children: ReactNode;
  onEdit?: () => void;
  onDelete?: () => void;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  canMoveUp?: boolean;
  canMoveDown?: boolean;
  canDelete?: boolean;
  editLabel?: string;
  className?: string;
}

export default function EditableSection({
  children,
  onEdit,
  onDelete,
  onMoveUp,
  onMoveDown,
  canMoveUp = false,
  canMoveDown = false,
  canDelete = true,
  editLabel = 'Edit',
  className = '',
}: EditableSectionProps) {
  const { isAdminMode } = useAdmin();
  const [isHovered, setIsHovered] = useState(false);

  if (!isAdminMode) {
    return <>{children}</>;
  }

  return (
    <div
      className={`relative group ${className}`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Content with admin visual indicators */}
      <div className="relative border-2 border-dashed border-transparent group-hover:border-red-300 transition-all duration-200 rounded-lg">
        {children}
        
        {/* Admin overlay */}
        {isHovered && (
          <div className="absolute inset-0 bg-red-500 bg-opacity-5 rounded-lg pointer-events-none" />
        )}
      </div>

      {/* Edit controls */}
      {isHovered && (
        <div className="absolute top-2 right-2 z-10 flex gap-1">
          {/* Reorder controls */}
          {canMoveUp && (
            <button
              onClick={onMoveUp}
              className="bg-blue-600 hover:bg-blue-700 text-white p-1 rounded text-xs transition-colors duration-200 shadow-lg"
              title="Move Up"
            >
              <i className="fas fa-arrow-up" />
            </button>
          )}
          
          {canMoveDown && (
            <button
              onClick={onMoveDown}
              className="bg-blue-600 hover:bg-blue-700 text-white p-1 rounded text-xs transition-colors duration-200 shadow-lg"
              title="Move Down"
            >
              <i className="fas fa-arrow-down" />
            </button>
          )}

          {/* Edit button */}
          {onEdit && (
            <button
              onClick={onEdit}
              className="bg-green-600 hover:bg-green-700 text-white px-2 py-1 rounded text-xs transition-colors duration-200 shadow-lg"
              title={editLabel}
            >
              <i className="fas fa-edit mr-1" />
              {editLabel}
            </button>
          )}

          {/* Delete button */}
          {canDelete && onDelete && (
            <button
              onClick={() => {
                if (window.confirm('Are you sure you want to delete this item?')) {
                  onDelete();
                }
              }}
              className="bg-red-600 hover:bg-red-700 text-white p-1 rounded text-xs transition-colors duration-200 shadow-lg"
              title="Delete"
            >
              <i className="fas fa-trash" />
            </button>
          )}
        </div>
      )}

      {/* Edit indicator */}
      {isHovered && (
        <div className="absolute bottom-2 left-2 z-10">
          <span className="bg-red-600 text-white px-2 py-1 rounded text-xs font-medium shadow-lg">
            <i className="fas fa-edit mr-1" />
            Editable
          </span>
        </div>
      )}
    </div>
  );
}