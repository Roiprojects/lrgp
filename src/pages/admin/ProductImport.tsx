import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Upload, Download, FileSpreadsheet, AlertCircle, CheckCircle2, XCircle, ImagePlus, Copy, Check, Trash2, Loader2, RefreshCw, Clock, AlertTriangle } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import AdminLayout from "@/components/admin/AdminLayout";
import { exportRowsToCsv, parseSpreadsheetBuffer } from '@/lib/spreadsheet';
import { uploadToB2 } from '@/lib/b2Upload';

type ImageUploadStatus = 'pending' | 'uploading' | 'success' | 'failed' | 'timeout';

interface UploadedImage {
  name: string;
  url: string;
  copied: boolean;
  status: ImageUploadStatus;
  error?: string;
  file?: File;
  progress: number;
}

interface Category {
  id: string;
  name: string;
  parent_id: string | null;
}

interface ImportError {
  row: number;
  field: string;
  message: string;
}

interface ImportResult {
  success: number;
  failed: number;
  errors: ImportError[];
}

const ProductImport = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedSubcategory, setSelectedSubcategory] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [fileData, setFileData] = useState<ArrayBuffer | null>(null);
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<ImportResult | null>(null);
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [uploadingImages, setUploadingImages] = useState(false);
  const { toast } = useToast();

  const MAX_CONCURRENT_UPLOADS = 2;
  const MAX_UPLOAD_ATTEMPTS = 2;
  const RETRY_BASE_DELAY_MS = 600;
  const UPLOAD_TIMEOUT_UI_SECONDS = 240;

  const wait = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const isRetryableUploadError = (error: unknown) => {
    const message = error instanceof Error ? error.message.toLowerCase() : '';
    return (
      message.includes('failed to fetch') ||
      message.includes('network') ||
      message.includes('timed out') ||
      message.includes('timeout') ||
      message.includes('load failed')
    );
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('id, name, parent_id')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    }
  };

  const getMainCategories = () => {
    return categories.filter(cat => !cat.parent_id);
  };

  const getSubCategories = (parentId: string) => {
    return categories.filter(cat => cat.parent_id === parentId);
  };

  const downloadSampleCSV = () => {
    const sampleData = [
      {
        name: "Gold Wedding Ring",
        category_name: "Rings",
        subcategory_name: "Wedding Rings",
        description: "Beautiful 22K gold wedding ring with intricate design",
        short_description: "Elegant 22K gold wedding ring",
        price: 45000,
        weight: "5.2g",
        features: "22K Gold|Hallmarked|Handcrafted",
        main_image: "https://example.com/image.jpg",
        gallery_images: "https://example.com/img1.jpg|https://example.com/img2.jpg",
        is_featured: "TRUE",
        is_active: "TRUE",
        meta_title: "22K Gold Wedding Ring - Elegant Design",
        meta_description: "Shop premium 22K gold wedding rings with hallmark certification",
        sort_order: 1
      },
      {
        name: "Diamond Necklace Set",
        category_name: "Necklaces",
        subcategory_name: "",
        description: "Stunning diamond necklace set with matching earrings",
        short_description: "Premium diamond necklace set",
        price: 125000,
        weight: "15.5g",
        features: "18K Gold|Diamonds|Complete Set",
        main_image: "",
        gallery_images: "",
        is_featured: "FALSE",
        is_active: "TRUE",
        meta_title: "",
        meta_description: "",
        sort_order: 2
      }
    ];

    exportRowsToCsv(sampleData, "product_import_sample.csv");
  };

  const validateRow = (row: any, rowIndex: number): ImportError[] => {
    const errors: ImportError[] = [];

    // Required fields validation
    if (!row.name || row.name.toString().trim() === '') {
      errors.push({
        row: rowIndex,
        field: 'name',
        message: 'Product name is required'
      });
    }

    if (row.name && row.name.toString().length > 200) {
      errors.push({
        row: rowIndex,
        field: 'name',
        message: 'Product name must be less than 200 characters'
      });
    }

    if (row.price && (isNaN(row.price) || row.price < 0)) {
      errors.push({
        row: rowIndex,
        field: 'price',
        message: 'Price must be a valid positive number'
      });
    }

    if (row.is_featured && !['TRUE', 'FALSE', true, false].includes(row.is_featured)) {
      errors.push({
        row: rowIndex,
        field: 'is_featured',
        message: 'is_featured must be TRUE or FALSE'
      });
    }

    if (row.is_active && !['TRUE', 'FALSE', true, false].includes(row.is_active)) {
      errors.push({
        row: rowIndex,
        field: 'is_active',
        message: 'is_active must be TRUE or FALSE'
      });
    }

    if (row.sort_order && (isNaN(row.sort_order) || row.sort_order < 0)) {
      errors.push({
        row: rowIndex,
        field: 'sort_order',
        message: 'sort_order must be a valid positive number'
      });
    }

    return errors;
  };

  const generateSlug = (name: string) => {
    const base = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const suffix = Math.random().toString(36).substring(2, 7);
    return `${base}-${suffix}`;
  };

  const handleImport = async () => {
    if (!fileData) {
      toast({
        variant: "destructive",
        title: "Error",
        description: "Please select a file to import",
      });
      return;
    }

    // Category selection is optional - can come from CSV or dropdown

    setImporting(true);
    setResult(null);

    try {
      const jsonData = await parseSpreadsheetBuffer(fileData, file?.name);

      const errors: ImportError[] = [];
      let successCount = 0;
      let failedCount = 0;

      for (let i = 0; i < jsonData.length; i++) {
        const row: any = jsonData[i];
        const rowIndex = i + 2; // +2 because Excel rows start at 1 and we have header

        // Validate row
        const rowErrors = validateRow(row, rowIndex);
        if (rowErrors.length > 0) {
          errors.push(...rowErrors);
          failedCount++;
          continue;
        }

        try {
          // Parse features
          const features = row.features 
            ? row.features.toString().split('|').map((f: string) => f.trim())
            : [];

          // Parse gallery images
          const galleryImages = row.gallery_images 
            ? row.gallery_images.toString().split('|').map((img: string) => img.trim()).filter((img: string) => img)
            : [];

          // Resolve category: CSV column > UI dropdown > null
          let resolvedCategoryId: string | null = selectedCategory || null;
          if (row.category_name && row.category_name.toString().trim()) {
            const csvCatName = row.category_name.toString().trim().toLowerCase();
            const matchedCat = categories.find(c => !c.parent_id && c.name.toLowerCase() === csvCatName);
            if (matchedCat) resolvedCategoryId = matchedCat.id;
          }

          // Resolve subcategory: CSV column > UI dropdown > null
          let resolvedSubcategoryId: string | null = selectedSubcategory || null;
          if (row.subcategory_name && row.subcategory_name.toString().trim() && resolvedCategoryId) {
            const csvSubName = row.subcategory_name.toString().trim().toLowerCase();
            const matchedSub = categories.find(c => c.parent_id === resolvedCategoryId && c.name.toLowerCase() === csvSubName);
            if (matchedSub) resolvedSubcategoryId = matchedSub.id;
          }

          const productData = {
            name: row.name.toString().trim(),
            slug: generateSlug(row.name.toString()),
            description: row.description?.toString() || '',
            short_description: row.short_description?.toString() || '',
            price: row.price ? parseFloat(row.price) : null,
            weight: row.weight?.toString() || '',
            features: features,
            category_id: resolvedCategoryId,
            subcategory_id: resolvedSubcategoryId,
            main_image: row.main_image?.toString() || '',
            gallery_images: galleryImages,
            is_featured: row.is_featured === 'TRUE' || row.is_featured === true,
            is_active: row.is_active === 'TRUE' || row.is_active === true || row.is_active === undefined,
            meta_title: row.meta_title?.toString() || row.name.toString(),
            meta_description: row.meta_description?.toString() || row.short_description?.toString() || '',
            sort_order: row.sort_order ? parseInt(row.sort_order) : 0,
          };

          const { error } = await supabase
            .from('products')
            .insert([productData]);

          if (error) throw error;
          successCount++;
        } catch (error: any) {
          errors.push({
            row: rowIndex,
            field: 'general',
            message: error.message || 'Failed to insert product'
          });
          failedCount++;
        }
      }

      setResult({
        success: successCount,
        failed: failedCount,
        errors: errors
      });

      if (successCount > 0) {
        toast({
          title: "Import Completed",
          description: `Successfully imported ${successCount} products${failedCount > 0 ? `, ${failedCount} failed` : ''}`,
        });
      }
    } catch (error: any) {
      console.error('Error importing products:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to import products: " + error.message,
      });
    } finally {
      setImporting(false);
    }
  };

  const runConcurrentUploads = async (
    indices: number[],
    worker: (index: number) => Promise<void>
  ) => {
    if (indices.length === 0) return;

    let cursor = 0;
    const workers = Array.from(
      { length: Math.min(MAX_CONCURRENT_UPLOADS, indices.length) },
      async () => {
        while (cursor < indices.length) {
          const currentIndex = indices[cursor++];
          await worker(currentIndex);
        }
      }
    );

    await Promise.allSettled(workers);
  };

  const uploadSingleImage = async (file: File, index: number): Promise<void> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}_${Math.random().toString(36).substring(2, 9)}.${fileExt}`;

    setUploadedImages(prev =>
      prev.map((img, i) =>
        i === index
          ? { ...img, status: 'uploading', progress: 10, error: undefined }
          : img
      )
    );

    const progressInterval = setInterval(() => {
      setUploadedImages(prev =>
        prev.map((img, i) => {
          if (i === index && img.status === 'uploading' && img.progress < 85) {
            return { ...img, progress: Math.min(img.progress + Math.random() * 12, 85) };
          }
          return img;
        })
      );
    }, 500);

    try {
      let lastError: Error | null = null;

      for (let attempt = 1; attempt <= MAX_UPLOAD_ATTEMPTS; attempt++) {
        try {
          const publicUrl = await uploadToB2(file, 'products', fileName);

          setUploadedImages(prev =>
            prev.map((img, i) =>
              i === index
                ? { ...img, url: publicUrl, status: 'success', progress: 100, error: undefined }
                : img
            )
          );
          return;
        } catch (error) {
          lastError = error instanceof Error ? error : new Error('Upload failed');

          if (attempt < MAX_UPLOAD_ATTEMPTS && isRetryableUploadError(lastError)) {
            setUploadedImages(prev =>
              prev.map((img, i) =>
                i === index
                  ? {
                      ...img,
                      status: 'uploading',
                      error: `Retrying (${attempt}/${MAX_UPLOAD_ATTEMPTS - 1})...`,
                      progress: Math.max(img.progress, 15),
                    }
                  : img
              )
            );
            await wait(RETRY_BASE_DELAY_MS * attempt);
            continue;
          }

          throw lastError;
        }
      }
    } catch (error: any) {
      const errorMessage = error instanceof Error ? error.message : 'Upload failed';
      const isTimeout = errorMessage.includes('timed out') || errorMessage.includes('AbortError');

      setUploadedImages(prev =>
        prev.map((img, i) =>
          i === index
            ? {
                ...img,
                status: isTimeout ? 'timeout' : 'failed',
                error: errorMessage,
                progress: 0,
              }
            : img
        )
      );
    } finally {
      clearInterval(progressInterval);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const selectedFiles = Array.from(files);
    const startIndex = uploadedImages.length;
    const queuedIndices = selectedFiles.map((_, offset) => startIndex + offset);

    setUploadingImages(true);

    const newEntries: UploadedImage[] = selectedFiles.map(file => ({
      name: file.name,
      url: '',
      copied: false,
      status: 'pending' as ImageUploadStatus,
      file,
      progress: 0,
    }));

    setUploadedImages(prev => [...prev, ...newEntries]);

    try {
      await runConcurrentUploads(queuedIndices, async (index) => {
        const selectedFile = selectedFiles[index - startIndex];
        if (!selectedFile) return;
        await uploadSingleImage(selectedFile, index);
      });
    } finally {
      setUploadingImages(false);
      e.target.value = '';
    }
  };

  const retryUpload = async (index: number) => {
    const img = uploadedImages[index];
    if (!img?.file) {
      toast({ variant: "destructive", title: "Retry Failed", description: "Original file reference lost. Please re-select the file." });
      return;
    }

    setUploadingImages(true);
    try {
      await uploadSingleImage(img.file, index);
    } finally {
      setUploadingImages(false);
    }
  };

  const retryAllFailed = async () => {
    const failedIndices = uploadedImages
      .map((img, i) => (img.status === 'failed' || img.status === 'timeout') ? i : -1)
      .filter(i => i !== -1);

    if (failedIndices.length === 0) return;

    setUploadingImages(true);

    try {
      await runConcurrentUploads(failedIndices, async (index) => {
        const img = uploadedImages[index];
        if (!img?.file) {
          setUploadedImages(prev =>
            prev.map((entry, i) =>
              i === index
                ? { ...entry, status: 'failed', error: 'Original file reference lost. Please re-select the file.' }
                : entry
            )
          );
          return;
        }

        await uploadSingleImage(img.file, index);
      });
    } finally {
      setUploadingImages(false);
    }
  };

  const copyToClipboard = async (url: string, index: number) => {
    await navigator.clipboard.writeText(url);
    setUploadedImages(prev =>
      prev.map((img, i) => i === index ? { ...img, copied: true } : img)
    );
    setTimeout(() => {
      setUploadedImages(prev =>
        prev.map((img, i) => i === index ? { ...img, copied: false } : img)
      );
    }, 2000);
  };

  const copyAllUrls = async () => {
    const successUrls = uploadedImages.filter(img => img.status === 'success').map(img => img.url).join('\n');
    if (!successUrls) return;
    await navigator.clipboard.writeText(successUrls);
    toast({ title: "Copied", description: "All successful image URLs copied to clipboard" });
  };

  const removeImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold">Product Import</h1>
          <p className="text-muted-foreground">Import products from Excel/CSV file</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Import Instructions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <div className="space-y-2">
                  <p className="font-semibold">Before importing, please note:</p>
                  <ul className="list-disc list-inside space-y-1 text-sm">
                    <li><strong>Required fields:</strong> name</li>
                    <li><strong>Optional fields:</strong> description, short_description, price, weight, features, main_image, gallery_images, is_featured, is_active, meta_title, meta_description, sort_order</li>
                    <li><strong>Features format:</strong> Separate multiple features with pipe (|) symbol. Example: "22K Gold|Hallmarked|Handcrafted"</li>
                    <li><strong>Gallery Images format:</strong> Separate multiple image URLs with pipe (|) symbol</li>
                    <li><strong>Boolean values:</strong> Use TRUE or FALSE for is_featured and is_active fields</li>
                    <li><strong>Image URLs:</strong> Images are optional. If provided, use full URLs (https://...)</li>
                    <li><strong>Category Selection:</strong> Optional. You can specify <code>category_name</code> and <code>subcategory_name</code> columns in the CSV, or select from the dropdown, or skip entirely</li>
                    <li><strong>Price:</strong> Enter numeric values only (without currency symbols)</li>
                  </ul>
                </div>
              </AlertDescription>
            </Alert>

            <div className="flex gap-4">
              <Button onClick={downloadSampleCSV} variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Download Sample Excel
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Import Products</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Select Main Category (Optional)</label>
                <Select 
                  value={selectedCategory} 
                  onValueChange={(value) => {
                    setSelectedCategory(value);
                    setSelectedSubcategory("");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose category" />
                  </SelectTrigger>
                  <SelectContent>
                    {getMainCategories().map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">Select Subcategory (Optional)</label>
                <Select 
                  value={selectedSubcategory} 
                  onValueChange={setSelectedSubcategory}
                  disabled={!selectedCategory}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose subcategory" />
                  </SelectTrigger>
                  <SelectContent>
                    {getSubCategories(selectedCategory).map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Select Excel/CSV File *</label>
              <div className="flex gap-4 items-center">
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={async (e) => {
                    const selected = e.target.files?.[0] || null;
                    setFile(selected);
                    if (selected) {
                      try {
                        const buffer = await selected.arrayBuffer();
                        setFileData(buffer);
                      } catch {
                        setFileData(null);
                      }
                    } else {
                      setFileData(null);
                    }
                  }}
                  className="flex-1 text-sm file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                />
                <Button onClick={handleImport} disabled={importing || !fileData}>
                  <Upload className="h-4 w-4 mr-2" />
                  {importing ? 'Importing...' : 'Import Products'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {result && (
          <Card>
            <CardHeader>
              <CardTitle>Import Results</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4">
                <div className="flex items-center gap-2 text-green-600">
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-semibold">Success: {result.success}</span>
                </div>
                <div className="flex items-center gap-2 text-red-600">
                  <XCircle className="h-5 w-5" />
                  <span className="font-semibold">Failed: {result.failed}</span>
                </div>
              </div>

              {result.errors.length > 0 && (
                <div className="space-y-2">
                  <h3 className="font-semibold text-red-600">Errors:</h3>
                  <div className="max-h-60 overflow-y-auto space-y-2">
                    {result.errors.map((error, index) => (
                      <Alert key={index} variant="destructive">
                        <AlertDescription>
                          <strong>Row {error.row}, Field "{error.field}":</strong> {error.message}
                        </AlertDescription>
                      </Alert>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ImagePlus className="h-5 w-5" />
              Upload Product Images
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Upload images to get their URLs. You can then use these URLs in your Excel import file.
            </p>

            <div className="flex gap-4 items-center flex-wrap">
              <label className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors">
                <ImagePlus className="h-4 w-4" />
                {uploadingImages ? 'Uploading...' : 'Select Images'}
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handleImageUpload}
                  disabled={uploadingImages}
                  className="hidden"
                />
              </label>
              {uploadingImages && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
              {uploadedImages.filter(img => img.status === 'success').length > 0 && (
                <Button variant="outline" size="sm" onClick={copyAllUrls}>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy All URLs
                </Button>
              )}
              {uploadedImages.some(img => img.status === 'failed' || img.status === 'timeout') && (
                <Button variant="outline" size="sm" onClick={retryAllFailed} disabled={uploadingImages}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Retry All Failed
                </Button>
              )}
            </div>

            {/* Upload summary stats */}
            {uploadedImages.length > 0 && (
              <div className="flex gap-4 text-sm">
                <span className="text-muted-foreground">
                  Total: {uploadedImages.length}
                </span>
                {uploadedImages.filter(i => i.status === 'success').length > 0 && (
                  <span className="flex items-center gap-1 text-emerald-600">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {uploadedImages.filter(i => i.status === 'success').length} uploaded
                  </span>
                )}
                {uploadedImages.filter(i => i.status === 'uploading').length > 0 && (
                  <span className="flex items-center gap-1 text-primary">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    {uploadedImages.filter(i => i.status === 'uploading').length} uploading
                  </span>
                )}
                {uploadedImages.filter(i => i.status === 'pending').length > 0 && (
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" />
                    {uploadedImages.filter(i => i.status === 'pending').length} queued
                  </span>
                )}
                {uploadedImages.filter(i => i.status === 'failed').length > 0 && (
                  <span className="flex items-center gap-1 text-destructive">
                    <XCircle className="h-3.5 w-3.5" />
                    {uploadedImages.filter(i => i.status === 'failed').length} failed
                  </span>
                )}
                {uploadedImages.filter(i => i.status === 'timeout').length > 0 && (
                  <span className="flex items-center gap-1 text-amber-600">
                    <Clock className="h-3.5 w-3.5" />
                    {uploadedImages.filter(i => i.status === 'timeout').length} timed out
                  </span>
                )}
              </div>
            )}

            {uploadedImages.length > 0 && (
              <div className="space-y-2 max-h-[500px] overflow-y-auto">
                {uploadedImages.map((img, index) => (
                  <div
                    key={`${img.name}-${index}`}
                    className={`p-3 rounded-lg border transition-colors ${
                      img.status === 'success'
                        ? 'border-emerald-200 bg-emerald-50/50 dark:border-emerald-800 dark:bg-emerald-950/20'
                        : img.status === 'failed'
                        ? 'border-destructive/30 bg-destructive/5'
                        : img.status === 'timeout'
                        ? 'border-amber-300 bg-amber-50/50 dark:border-amber-700 dark:bg-amber-950/20'
                        : 'border-border bg-muted/30'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      {/* Thumbnail or status icon */}
                      {img.status === 'success' && img.url ? (
                        <img
                          src={img.url}
                          alt={img.name}
                          className="h-12 w-12 rounded object-cover flex-shrink-0"
                        />
                      ) : img.status === 'uploading' ? (
                        <div className="h-12 w-12 rounded bg-muted flex items-center justify-center flex-shrink-0">
                          <Loader2 className="h-5 w-5 animate-spin text-primary" />
                        </div>
                      ) : img.status === 'pending' ? (
                        <div className="h-12 w-12 rounded bg-muted flex items-center justify-center flex-shrink-0">
                          <Clock className="h-5 w-5 text-muted-foreground" />
                        </div>
                      ) : img.status === 'timeout' ? (
                        <div className="h-12 w-12 rounded bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center flex-shrink-0">
                          <Clock className="h-5 w-5 text-amber-600" />
                        </div>
                      ) : (
                        <div className="h-12 w-12 rounded bg-destructive/10 flex items-center justify-center flex-shrink-0">
                          <AlertTriangle className="h-5 w-5 text-destructive" />
                        </div>
                      )}

                      {/* Info */}
                      <div className="flex-1 min-w-0 space-y-1">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium truncate">{img.name}</p>
                          {img.status === 'success' && (
                            <CheckCircle2 className="h-4 w-4 text-emerald-500 flex-shrink-0" />
                          )}
                        </div>

                        {img.status === 'success' && img.url && (
                          <p className="text-xs text-muted-foreground truncate font-mono">{img.url}</p>
                        )}

                        {img.status === 'uploading' && (
                          <Progress value={img.progress} className="h-1.5" />
                        )}

                        {img.status === 'pending' && (
                          <p className="text-xs text-muted-foreground">Queued — waiting for upload slot</p>
                        )}

                        {img.status === 'failed' && (
                          <p className="text-xs text-destructive">{img.error || 'Upload failed'}</p>
                        )}

                        {img.status === 'timeout' && (
                          <p className="text-xs text-amber-600">Upload timed out after {UPLOAD_TIMEOUT_UI_SECONDS}s — check your connection and retry</p>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 flex-shrink-0">
                        {img.status === 'success' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => copyToClipboard(img.url, index)}
                          >
                            {img.copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Copy className="h-4 w-4" />}
                          </Button>
                        )}

                        {(img.status === 'failed' || img.status === 'timeout') && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => retryUpload(index)}
                            disabled={uploadingImages}
                          >
                            <RefreshCw className="h-4 w-4 mr-1" />
                            Retry
                          </Button>
                        )}

                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => removeImage(index)}
                          className="text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
};

export default ProductImport;
