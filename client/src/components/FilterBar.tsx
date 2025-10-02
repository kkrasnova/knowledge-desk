import React from 'react';
import { MaterialsQuery, Material } from '../types';
import { useCatalogs } from '../contexts/CatalogsContext';

interface FilterBarProps {
  filters: MaterialsQuery;
  onFiltersChange: (filters: MaterialsQuery) => void;
  materials: Material[];
  sortingSettings?: any;
}

const FilterBar: React.FC<FilterBarProps> = ({ filters, onFiltersChange, materials, sortingSettings }) => {
  const { catalogs } = useCatalogs();
  
  // Получаем уникальные типы файлов из существующих материалов
  const existingFileTypes = React.useMemo(() => {
    const uniqueTypes = new Set<string>();
    materials.forEach(material => {
      if (material.fileType) {
        uniqueTypes.add(material.fileType);
      }
    });
    return Array.from(uniqueTypes);
  }, [materials]);
  const handleSubjectChange = (subject: string) => {
    onFiltersChange({
      ...filters,
      subject: subject === 'All' ? undefined : subject as any,
    });
  };

  const handleExtChange = (ext: string) => {
    onFiltersChange({
      ...filters,
      ext: ext === 'All' ? undefined : ext,
    });
  };

  const handleTagChange = (tag: string) => {
    onFiltersChange({
      ...filters,
      tag: tag === 'All' ? undefined : tag,
    });
  };

  const handleSortChange = (field: MaterialsQuery['sort']) => {
    // Используем настройки сортировки для определения порядка по умолчанию
    const defaultOrder = sortingSettings?.order || 'asc';
    onFiltersChange({
      ...filters,
      sort: field || undefined,
      order: field ? (filters.order || defaultOrder) : undefined,
    });
  };

  const toggleOrder = () => {
    if (!filters.sort) return;
    onFiltersChange({
      ...filters,
      order: filters.order === 'desc' ? 'asc' : 'desc',
    });
  };

  const quickFilters = [
    { label: 'Всі матеріали', ext: 'All' },
    { label: 'Варіант 0: .txt, .jpg', ext: 'txt,jpg' },
    { label: 'Варіант 3: .py, .jpg', ext: 'py,jpg' },
    { label: 'HTML & PNG (Варіант 30)', ext: 'html,png' },
    { label: 'Текст та код', ext: 'txt,py,java,html,xml,cs,js,cpp,c,kt' },
    { label: 'Зображення', ext: 'jpg,png' },
    { label: 'PDF файли', ext: 'pdf' },
  ];

  // Фильтруем опции сортировки на основе настроек
  const allSortOptions: Array<{ label: string; value: MaterialsQuery['sort'] }> = [
    { label: 'Назва', value: 'name' },
    { label: 'Предмет', value: 'subject' },
    { label: 'Термін здачі', value: 'dueDate' },
    { label: 'Створено', value: 'createdAt' },
    { label: 'Змінено', value: 'modifiedAt' },
    { label: 'Завантажив (Варіант 30)', value: 'uploadedBy' },
    { label: 'Редагував', value: 'editedBy' },
    { label: 'Тип файлу', value: 'ext' },
  ];

  const sortOptions = React.useMemo(() => {
    if (!sortingSettings?.fields) return allSortOptions;
    
    return allSortOptions.filter(option => {
      const fieldMap: { [key: string]: string } = {
        'name': 'name',
        'subject': 'subject', 
        'dueDate': 'dueDate',
        'createdAt': 'createdAt',
        'modifiedAt': 'modifiedAt',
        'uploadedBy': 'uploadedBy',
        'editedBy': 'editedBy',
        'ext': 'fileType'
      };
      
      const fieldKey = option.value ? fieldMap[option.value] || option.value : '';
      return fieldKey && sortingSettings.fields[fieldKey] !== false;
    });
  }, [sortingSettings]);

  return (
    <div className="filter-bar">
      <div className="filter-group">
        <label>📖 Предмет:</label>
        <select
          value={filters.subject || 'All'}
          onChange={(e) => handleSubjectChange(e.target.value)}
        >
          <option value="All">Всі предмети</option>
          {catalogs.subjects.map(subject => (
            <option key={subject.id} value={subject.name}>
              {subject.name}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label>📁 Тип файлу:</label>
        <select
          value={filters.ext || 'All'}
          onChange={(e) => handleExtChange(e.target.value)}
        >
          {quickFilters.map(filter => (
            <option key={filter.ext} value={filter.ext}>
              {filter.label}
            </option>
          ))}
          {catalogs.fileTypes
            .filter(fileType => existingFileTypes.includes(fileType.id))
            .map(fileType => (
              <option key={fileType.id} value={fileType.extensions?.join(',')}>
                {fileType.name}
              </option>
            ))}
        </select>
      </div>

      <div className="filter-group">
        <label>🏷️ Tag:</label>
        <select
          value={filters.tag || 'All'}
          onChange={(e) => handleTagChange(e.target.value)}
        >
          <option value="All">Всі теги</option>
          {catalogs.tags.map(tag => (
            <option key={tag.id} value={tag.name}>
              {tag.name}
            </option>
          ))}
        </select>
      </div>

      <div className="filter-group">
        <label>↕️ Сортувати за:</label>
        <div className="sort-controls">
          <select
            value={filters.sort || ''}
            onChange={(e) => handleSortChange(e.target.value as MaterialsQuery['sort'])}
          >
            <option value="">Default</option>
            {sortOptions.map(option => (
              <option key={option.value} value={option.value || ''}>
                {option.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={toggleOrder}
            className="order-toggle"
            disabled={!filters.sort}
            title="Toggle sort order"
          >
            {filters.order === 'desc' ? '⬇️ Desc' : '⬆️ Asc'}
          </button>
        </div>
      </div>

      <div className="filter-group">
        <button
          onClick={() => onFiltersChange({})}
          className="clear-filters"
          title="Очистити всі фільтри"
        >
          🗑️ Очистити фільтри
        </button>
      </div>

      <div className="filter-group">
        <label>🎯 Швидкі варіанти:</label>
        <div className="variant-buttons">
          <button
            onClick={() => onFiltersChange({ sort: 'name', order: 'asc', ext: 'txt,jpg' })}
            className="variant-button"
            title="Варіант 0: Сортування за назвою (зростання) + фільтр .txt, .jpg"
          >
            📝 Варіант 0: Назва ↑ + .txt,.jpg
          </button>
          <button
            onClick={() => onFiltersChange({ sort: 'name', order: 'desc', ext: 'txt,jpg' })}
            className="variant-button"
            title="Варіант 0: Сортування за назвою (спадання) + фільтр .txt, .jpg"
          >
            📝 Варіант 0: Назва ↓ + .txt,.jpg
          </button>
          <button
            onClick={() => onFiltersChange({ sort: 'uploadedBy', order: 'asc', ext: 'py,jpg' })}
            className="variant-button"
            title="Варіант 3: Сортування за завантажив (зростання) + фільтр .py, .jpg"
          >
            👤 Варіант 3: Завантажив ↑ + .py,.jpg
          </button>
          <button
            onClick={() => onFiltersChange({ sort: 'uploadedBy', order: 'desc', ext: 'py,jpg' })}
            className="variant-button"
            title="Варіант 3: Сортування за завантажив (спадання) + фільтр .py, .jpg"
          >
            👤 Варіант 3: Завантажив ↓ + .py,.jpg
          </button>
        </div>
      </div>
    </div>
  );
};

export default FilterBar;
