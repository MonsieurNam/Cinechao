/* eslint-disable @typescript-eslint/no-explicit-any */
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import MiniLoadingOverlay from "@/components/ui/MiniLoadingOverlay";
import adminMovieService, { type Genre } from "@/services/admin/movie";
import adminMovieVersionService, {
  type MovieVersion,
} from "@/services/admin/movieVersion";
import adminProductionCompanyService, {
  type ProductionCompany,
} from "@/services/admin/productionCompany";
import React, { useEffect, useRef, useState } from "react";
import * as FaIcons from "react-icons/fa";
import { toast } from "react-toastify";

interface GenreVersionStepProps {
  formData: {
    genres: number[];
    version: number[];
    poster?: File | null;
    productionCompany?: number;
    companyName?: string;
  };
  errors: Record<string, string[]>;
  onInputChange: (field: string, value: any) => void;
}

const GenreVersionStep: React.FC<GenreVersionStepProps> = ({
  formData,
  errors,
  onInputChange,
}) => {
  const [genreOptions, setGenreOptions] = useState<Genre[]>([]);
  const [versionOptions, setVersionOptions] = useState<MovieVersion[]>([]);
  const [companyOptions, setCompanyOptions] = useState<ProductionCompany[]>([]);
  const [loading, setLoading] = useState(true);
  const [newGenre, setNewGenre] = useState("");
  const [addingGenre, setAddingGenre] = useState(false);
  const [newCompany, setNewCompany] = useState("");
  const [newCompanyAddress, setNewCompanyAddress] = useState("");
  const [newCompanyPhone, setNewCompanyPhone] = useState("");
  const [newCompanyEmail, setNewCompanyEmail] = useState("");
  const [addingCompany, setAddingCompany] = useState(false);
  const [companyQuery, setCompanyQuery] = useState("");
  const [showCompanyDropdown, setShowCompanyDropdown] = useState(false);
  const companyInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setLoading(true);
    Promise.all([
      adminMovieService.getAllGenres(),
      adminMovieVersionService.getAll(),
    ])
      .then(([genres, versions]) => {
        setGenreOptions(genres.data || []);
        setVersionOptions(versions || []);
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    adminProductionCompanyService
      .getAll()
      .then((data) => setCompanyOptions(data))
      .catch(() => setCompanyOptions([]));
  }, []);

  useEffect(() => {
    if (formData.companyName && formData.companyName.length > 0) {
      setCompanyQuery(formData.companyName);
    } else if (formData.productionCompany && companyOptions.length > 0) {
      const found = companyOptions.find(
        (c) => c.company_id === Number(formData.productionCompany)
      );
      if (found) setCompanyQuery(found.company_name);
    }
  }, [formData.companyName, formData.productionCompany, companyOptions]);

  const handleGenreToggle = (genreId: number) => {
    const currentGenres = formData.genres || [];
    const updatedGenres = currentGenres.includes(genreId)
      ? currentGenres.filter((g) => g !== genreId)
      : [...currentGenres, genreId];
    onInputChange("genres", updatedGenres);
  };

  const handleVersionToggle = (versionId: number) => {
    const currentVersions = formData.version || [];
    if (currentVersions.includes(versionId)) {
      onInputChange("version", []);
    } else if (currentVersions.length >= 1) {
      toast.warning("You can only select one version!");
      return;
    } else {
      onInputChange("version", [versionId]);
    }
  };

  const handleAddGenre = async () => {
    if (!newGenre.trim()) return;
    setAddingGenre(true);
    try {
      await adminMovieService.addGenre({ genresName: newGenre.trim() });
      const allGenres = await adminMovieService.getAllGenres();
      setGenreOptions(allGenres.data || []);
      const added = (allGenres.data || []).find(
        (g) => g.genresName.toLowerCase() === newGenre.trim().toLowerCase()
      );
      if (added && added.genresId) {
        handleGenreToggle(added.genresId);
        setNewGenre("");
      }
    } catch (err: any) {
      if (err?.response?.status === 409) {
        toast.warning("Genre name already exists");
      } else {
        toast.error("Failed to add genre");
      }
    } finally {
      setAddingGenre(false);
    }
  };

  const handleAddCompany = async () => {
    if (!newCompany.trim()) return;
    setAddingCompany(true);
    try {
      await adminProductionCompanyService.add({
        company_name: newCompany.trim(),
        address: newCompanyAddress.trim() || null,
        phone: newCompanyPhone.trim() || null,
        email: newCompanyEmail.trim() || null,
      });
      const allCompanies = await adminProductionCompanyService.getAll();
      setCompanyOptions(allCompanies);
      const added = allCompanies.find(
        (c) => c.company_name.toLowerCase() === newCompany.trim().toLowerCase()
      );
      if (added && added.company_id) {
        onInputChange("productionCompany", added.company_id);
        setNewCompany("");
        setNewCompanyAddress("");
        setNewCompanyPhone("");
        setNewCompanyEmail("");
      }
    } catch {
      // Có thể show toast lỗi nếu muốn
    } finally {
      setAddingCompany(false);
    }
  };

  const filteredCompanies = companyOptions.filter((c) =>
    c.company_name.toLowerCase().includes(companyQuery.toLowerCase())
  );

  const handleCompanySelect = (company: ProductionCompany) => {
    onInputChange("productionCompany", company.company_id);
    setCompanyQuery(company.company_name);
    setShowCompanyDropdown(false);
  };

  return (
    <div style={{ position: "relative" }}>
      <MiniLoadingOverlay show={loading} />
      <div className="space-y-10">
        {/* Genres Section */}
        <div className="flex items-center gap-4 mb-6">
          <Label className="text-base font-semibold text-slate-700 dark:text-slate-300">
            Movie Genres <span className="text-red-500">*</span>
          </Label>
          <input
            type="text"
            value={newGenre}
            onChange={(e) => setNewGenre(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") handleAddGenre();
            }}
            placeholder="Add new genre..."
            className="border rounded px-3 py-2 w-60"
            disabled={addingGenre}
          />
          <button
            type="button"
            onClick={handleAddGenre}
            disabled={addingGenre || !newGenre.trim()}
            className="px-3 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 disabled:opacity-50"
          >
            {addingGenre ? "Adding..." : "Add"}
          </button>
        </div>

        {loading ? (
          <div>Loading genres...</div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {genreOptions.map((genre) => {
              const isSelected = formData.genres?.includes(genre.genresId);
              return (
                <button
                  key={genre.genresId}
                  type="button"
                  onClick={() => handleGenreToggle(genre.genresId)}
                  className={`p-4 rounded-xl border-2 transition-all duration-200 group hover:scale-105
                    ${
                      isSelected
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-950/20 dark:border-blue-400"
                        : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-blue-300 dark:hover:border-blue-600"
                    }`}
                >
                  <div className="flex flex-col items-center space-y-2">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200
                        ${
                          isSelected
                            ? "bg-blue-100 dark:bg-blue-900/30"
                            : "bg-slate-100 dark:bg-slate-700 group-hover:bg-blue-50 dark:group-hover:bg-blue-950/20"
                        }`}
                    >
                      <FaIcons.FaTags
                        className={`w-6 h-6 transition-colors duration-200 ${
                          isSelected
                            ? "text-blue-600 dark:text-blue-400"
                            : "text-slate-500 dark:text-slate-400 group-hover:text-blue-500"
                        }`}
                      />
                    </div>
                    <span
                      className={`text-sm font-medium transition-colors duration-200 ${
                        isSelected
                          ? "text-blue-700 dark:text-blue-300"
                          : "text-slate-700 dark:text-slate-300 group-hover:text-blue-600"
                      }`}
                    >
                      {genre.genresName}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {formData.genres && formData.genres.length > 0 && (
          <div className="mt-6">
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
              Selected genres:
            </p>
            <div className="flex flex-wrap gap-2">
              {formData.genres.map((genreId) => {
                const genre = genreOptions.find((g) => g.genresId === genreId);
                return (
                  <Badge
                    key={genreId}
                    variant="secondary"
                    className="bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 px-3 py-1 text-sm font-medium"
                  >
                    {genre?.genresName || genreId}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleGenreToggle(genreId);
                      }}
                      className="ml-2 hover:text-red-600 transition-colors"
                    >
                      <FaIcons.FaTimes className="w-3 h-3" />
                    </button>
                  </Badge>
                );
              })}
            </div>
          </div>
        )}

        {errors.genres && (
          <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
            <FaIcons.FaExclamationCircle className="w-4 h-4" />
            {errors.genres}
          </p>
        )}
        <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
          Select at least one movie genre
        </p>

        {/* Versions Section */}
        <div>
          <Label className="text-base font-semibold text-slate-700 dark:text-slate-300 mb-6 block">
            Movie Versions <span className="text-red-500">*</span>
          </Label>

          {loading ? (
            <div>Loading versions...</div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {versionOptions.map((version) => {
                const isSelected = formData.version?.includes(
                  version.version_id
                );
                return (
                  <button
                    key={version.version_id}
                    type="button"
                    onClick={() => handleVersionToggle(version.version_id)}
                    className={`p-4 rounded-xl border-2 transition-all duration-200 group hover:scale-105
                      ${
                        isSelected
                          ? "border-green-500 bg-green-50 dark:bg-green-950/20 dark:border-green-400"
                          : "border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:border-green-300 dark:hover:border-green-600"
                      }`}
                  >
                    <div className="flex flex-col items-center space-y-2">
                      <div
                        className={`w-12 h-12 rounded-full flex items-center justify-center transition-all duration-200
                          ${
                            isSelected
                              ? "bg-green-100 dark:bg-green-900/30"
                              : "bg-slate-100 dark:bg-slate-700 group-hover:bg-green-50 dark:group-hover:bg-green-950/20"
                          }`}
                      >
                        <FaIcons.FaDesktop
                          className={`w-6 h-6 transition-colors duration-200 ${
                            isSelected
                              ? "text-green-600 dark:text-green-400"
                              : "text-slate-500 dark:text-slate-400 group-hover:text-green-500"
                          }`}
                        />
                      </div>
                      <span
                        className={`text-sm font-medium transition-colors duration-200 ${
                          isSelected
                            ? "text-green-700 dark:text-green-300"
                            : "text-slate-700 dark:text-slate-300 group-hover:text-green-600"
                        }`}
                      >
                        {version.version_name}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {formData.version && formData.version.length > 0 && (
            <div className="mt-6">
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-3">
                Selected versions:
              </p>
              <div className="flex flex-wrap gap-2">
                {formData.version.map((versionId) => {
                  const version = versionOptions.find(
                    (v) => v.version_id === versionId
                  );
                  return (
                    <Badge
                      key={versionId}
                      variant="secondary"
                      className="bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300 px-3 py-1 text-sm font-medium"
                    >
                      {version?.version_name || versionId}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleVersionToggle(versionId);
                        }}
                        className="ml-2 hover:text-red-600 transition-colors"
                      >
                        <FaIcons.FaTimes className="w-3 h-3" />
                      </button>
                    </Badge>
                  );
                })}
              </div>
            </div>
          )}

          {errors.version && (
            <p className="mt-3 text-sm text-red-600 dark:text-red-400 flex items-center gap-2">
              <FaIcons.FaExclamationCircle className="w-4 h-4" />
              {errors.version}
            </p>
          )}
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            Select at least one movie version
          </p>
        </div>

        {/* Production Company Section - moved from BasicInfoStep */}
        <div className="mb-6">
          <Label className="text-base font-semibold text-slate-700 dark:text-slate-300 min-w-[160px] block mb-2">
            Production Company <span className="text-red-500">*</span>
          </Label>
          <div className="flex items-center gap-3 mb-3">
            <div className="relative flex-1 min-w-0">
              <input
                ref={companyInputRef}
                type="text"
                value={companyQuery}
                onChange={(e) => {
                  setCompanyQuery(e.target.value);
                  setShowCompanyDropdown(true);
                }}
                onFocus={() => setShowCompanyDropdown(true)}
                placeholder="Search or add company..."
                className="border rounded px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-orange-400"
                disabled={addingCompany}
              />
              {showCompanyDropdown && filteredCompanies.length > 0 && (
                <div className="absolute z-10 bg-white border rounded w-full mt-1 max-h-48 overflow-auto shadow-lg">
                  {filteredCompanies.map((c) => (
                    <div
                      key={c.company_id}
                      className="px-3 py-2 hover:bg-orange-100 cursor-pointer"
                      onClick={() => handleCompanySelect(c)}
                    >
                      {c.company_name}
                    </div>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={handleAddCompany}
              disabled={addingCompany || !companyQuery.trim()}
              className="px-4 py-2 bg-orange-500 text-white rounded hover:bg-orange-600 disabled:opacity-50 font-semibold shadow min-w-[70px]"
            >
              {addingCompany ? "Adding..." : "Add"}
            </button>
          </div>
          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              value={newCompanyAddress}
              onChange={(e) => setNewCompanyAddress(e.target.value)}
              placeholder="Address (optional)"
              className="border rounded px-3 py-2 flex-1 min-w-[180px] focus:outline-none focus:ring-2 focus:ring-orange-400"
              disabled={addingCompany}
            />
            <input
              type="text"
              value={newCompanyPhone}
              onChange={(e) => setNewCompanyPhone(e.target.value)}
              placeholder="Phone (optional)"
              className="border rounded px-3 py-2 flex-1 min-w-[150px] focus:outline-none focus:ring-2 focus:ring-orange-400"
              disabled={addingCompany}
            />
            <input
              type="email"
              value={newCompanyEmail}
              onChange={(e) => setNewCompanyEmail(e.target.value)}
              placeholder="Email (optional)"
              className="border rounded px-3 py-2 flex-1 min-w-[180px] focus:outline-none focus:ring-2 focus:ring-orange-400"
              disabled={addingCompany}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default GenreVersionStep;
