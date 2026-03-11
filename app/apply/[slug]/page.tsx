"use client"

import { use, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  Upload,
  CheckCircle,
  FileText,
  Loader2,
  AlertCircle,
  IndianRupee,
  Shield,
  Search,
  Send,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { PageLayout } from "@/components/kisan-sathi/page-layout"
import { getSchemeBySlug } from "@/lib/schemes-data"
import { useAuth } from "@/lib/auth-context"

const steps = [
  { number: 1, title: "Required Documents" },
  { number: 2, title: "Document Upload" },
  { number: 3, title: "Verification" },
  { number: 4, title: "Submit Application" },
]

const requiredDocuments = [
  { id: "aadhaar", name: "Aadhaar Card", uploaded: false, verified: false },
  { id: "land", name: "Land Ownership Proof", uploaded: false, verified: false },
  { id: "bank", name: "Bank Account Details", uploaded: false, verified: false },
  { id: "income", name: "Income Certificate", uploaded: false, verified: false },
]

export default function ApplyPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params)
  const router = useRouter()
  const scheme = getSchemeBySlug(slug)
  const { user } = useAuth()

  const [currentStep, setCurrentStep] = useState(1)
  const [documents, setDocuments] = useState(requiredDocuments)
  const [isProcessing, setIsProcessing] = useState(false)
  const [processingDoc, setProcessingDoc] = useState<string | null>(null)
  const [verificationComplete, setVerificationComplete] = useState(false)
  const [duplicateChecked, setDuplicateChecked] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [applicationSubmitted, setApplicationSubmitted] = useState(false)
  const [applicationId, setApplicationId] = useState("")

  if (!scheme) {
    notFound()
  }

  const handleUpload = async (docId: string) => {
    setProcessingDoc(docId)
    setIsProcessing(true)

    // Simulate document processing
    await new Promise((resolve) => setTimeout(resolve, 2000))

    setDocuments((prev) =>
      prev.map((doc) =>
        doc.id === docId ? { ...doc, uploaded: true, verified: true } : doc
      )
    )
    setIsProcessing(false)
    setProcessingDoc(null)

    // Check if all documents are uploaded
    const updatedDocs = documents.map((doc) =>
      doc.id === docId ? { ...doc, uploaded: true, verified: true } : doc
    )
    if (updatedDocs.every((doc) => doc.uploaded)) {
      setCurrentStep(3)
    }
  }

  const handleVerification = async () => {
    setIsProcessing(true)
    await new Promise((resolve) => setTimeout(resolve, 3000))
    setVerificationComplete(true)
    await new Promise((resolve) => setTimeout(resolve, 1500))
    setDuplicateChecked(true)
    setIsProcessing(false)
    setCurrentStep(4)
  }

  const handleSubmit = async () => {
    if (!user) {
        alert("Please login to submit application")
        return
    }
    setIsSubmitting(true)
    try {
        const response = await fetch("http://127.0.0.1:8000/applications", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                farmer_id: user.id || 1,
                scheme_id: parseInt(scheme.id),
                status: "pending",
            }),
        })
        if (response.ok) {
            const data = await response.json()
            setApplicationId(data.application_number)
            setApplicationSubmitted(true)
        } else {
            console.error("Failed to submit application")
            alert("Failed to submit application. Please try again.")
        }
    } catch (err) {
        console.error(err)
        alert("An error occurred. Please try again.")
    } finally {
        setIsSubmitting(false)
    }
  }

  const allDocsUploaded = documents.every((doc) => doc.uploaded)
  const uploadedCount = documents.filter((doc) => doc.uploaded).length

  if (applicationSubmitted) {
    return (
      <PageLayout>
        <div className="max-w-2xl mx-auto py-12 px-4">
          <Card className="bg-white shadow-lg border-[#E5E7EB] text-center">
            <CardContent className="pt-10 pb-8">
              <div className="w-20 h-20 rounded-full bg-[#2E7D32]/10 flex items-center justify-center mx-auto mb-6">
                <CheckCircle className="h-10 w-10 text-[#2E7D32]" />
              </div>
              <h1 className="text-2xl font-bold text-[#1F2933] mb-2">
                Application Submitted Successfully
              </h1>
              <p className="text-[#4B5563] mb-6">
                Your application has been recorded.
              </p>

              <div className="bg-[#F5F7F6] rounded-lg p-4 mb-6">
                <p className="text-sm text-[#4B5563]">Application ID</p>
                <p className="text-xl font-bold text-[#1F2933]">{applicationId}</p>
              </div>

              <div className="text-left bg-[#E8F5E9] rounded-lg p-4 mb-6">
                <p className="font-medium text-[#1F2933] mb-3">Next Steps:</p>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-[#4B5563]">
                    <CheckCircle className="h-4 w-4 text-[#2E7D32]" />
                    Document Verification
                  </div>
                  <div className="flex items-center gap-2 text-[#4B5563]">
                    <CheckCircle className="h-4 w-4 text-[#2E7D32]" />
                    Government Review
                  </div>
                  <div className="flex items-center gap-2 text-[#4B5563]">
                    <CheckCircle className="h-4 w-4 text-[#2E7D32]" />
                    Approval and Fund Disbursement
                  </div>
                </div>
              </div>

              <Link href="/applied-schemes">
                <Button className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white">
                  Track Application Status
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <div className="max-w-4xl mx-auto py-8 px-4">
        {/* Back Button */}
        <Link href={`/scheme/${slug}`} className="inline-flex items-center gap-2 text-[#2E7D32] hover:text-[#1B5E20] mb-6">
          <ArrowLeft className="h-4 w-4" />
          Back to Scheme Details
        </Link>

        {/* Page Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-[#1F2933]">Apply for Scheme</h1>
          <p className="mt-1 text-[#4B5563]">
            Complete the application process and upload required documents.
          </p>
        </div>

        {/* Step Indicator */}
        <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2">
          {steps.map((step, index) => (
            <div key={step.number} className="flex items-center">
              <div
                className={`flex items-center gap-2 ${
                  currentStep >= step.number ? "text-[#2E7D32]" : "text-[#4B5563]"
                }`}
              >
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold shrink-0 ${
                    currentStep > step.number
                      ? "bg-[#2E7D32] text-white"
                      : currentStep === step.number
                      ? "bg-[#2E7D32] text-white"
                      : "bg-[#E5E7EB] text-[#4B5563]"
                  }`}
                >
                  {currentStep > step.number ? (
                    <CheckCircle className="h-4 w-4" />
                  ) : (
                    step.number
                  )}
                </div>
                <span className="hidden sm:inline font-medium whitespace-nowrap">{step.title}</span>
              </div>
              {index < steps.length - 1 && (
                <div
                  className={`w-8 sm:w-16 h-0.5 mx-2 ${
                    currentStep > step.number ? "bg-[#2E7D32]" : "bg-[#E5E7EB]"
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Scheme Summary */}
        <Card className="bg-white shadow-sm border-[#E5E7EB] mb-6">
          <CardContent className="pt-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <Badge
                  variant="secondary"
                  className={
                    scheme.type === "Central"
                      ? "bg-[#2E5FA7]/10 text-[#2E5FA7] mb-2"
                      : "bg-[#F37021]/10 text-[#F37021] mb-2"
                  }
                >
                  {scheme.type} Government Scheme
                </Badge>
                <h2 className="text-xl font-bold text-[#1F2933]">{scheme.name}</h2>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm text-[#4B5563]">Benefit</p>
                  <p className="font-bold text-[#2E7D32] flex items-center gap-1">
                    <IndianRupee className="h-4 w-4" />
                    {scheme.benefit}
                  </p>
                </div>
                {scheme.matchPercentage && (
                  <Badge className="bg-[#2E7D32] text-white">
                    {scheme.matchPercentage}% Match
                  </Badge>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Document Upload Section */}
        {currentStep <= 2 && (
          <Card className="bg-white shadow-sm border-[#E5E7EB] mb-6">
            <CardHeader>
              <CardTitle className="text-lg text-[#1F2933] flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#F37021]" />
                Required Documents
                <span className="ml-auto text-sm font-normal text-[#4B5563]">
                  {uploadedCount}/{documents.length} uploaded
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Progress value={(uploadedCount / documents.length) * 100} className="mb-6 h-2" />
              <div className="space-y-4">
                {documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-4 bg-[#F5F7F6] rounded-lg"
                  >
                    <div className="flex items-center gap-3">
                      {doc.verified ? (
                        <CheckCircle className="h-5 w-5 text-[#2E7D32]" />
                      ) : (
                        <div className="h-5 w-5 rounded border-2 border-[#E5E7EB]" />
                      )}
                      <span className="font-medium text-[#1F2933]">{doc.name}</span>
                      {doc.verified && (
                        <Badge variant="secondary" className="bg-[#2E7D32]/10 text-[#2E7D32]">
                          Verified
                        </Badge>
                      )}
                    </div>
                    {!doc.uploaded && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-[#2E7D32] text-[#2E7D32] hover:bg-[#2E7D32] hover:text-white"
                        onClick={() => handleUpload(doc.id)}
                        disabled={isProcessing}
                      >
                        {processingDoc === doc.id ? (
                          <>
                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                            Processing...
                          </>
                        ) : (
                          <>
                            <Upload className="h-4 w-4 mr-2" />
                            Upload
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              {processingDoc && (
                <div className="mt-4 p-4 bg-[#E8F5E9] rounded-lg">
                  <div className="flex items-center gap-2 text-[#2E7D32]">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span className="text-sm">Scanning document... Extracting information... Auto-filling form fields...</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Verification Section */}
        {currentStep === 3 && (
          <Card className="bg-white shadow-sm border-[#E5E7EB] mb-6">
            <CardHeader>
              <CardTitle className="text-lg text-[#1F2933] flex items-center gap-2">
                <Shield className="h-5 w-5 text-[#2E5FA7]" />
                AI Eligibility Verification
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!verificationComplete ? (
                <div className="text-center py-8">
                  {!isProcessing ? (
                    <>
                      <p className="text-[#4B5563] mb-4">
                        All documents uploaded. Click to verify your eligibility.
                      </p>
                      <Button
                        className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white"
                        onClick={handleVerification}
                      >
                        <Search className="h-4 w-4 mr-2" />
                        Verify Eligibility
                      </Button>
                    </>
                  ) : (
                    <div className="space-y-4">
                      <Loader2 className="h-8 w-8 animate-spin mx-auto text-[#2E7D32]" />
                      <div className="space-y-2 text-sm text-[#4B5563]">
                        <p>Analyzing farmer profile...</p>
                        <p>Matching eligibility rules...</p>
                        <p>Checking scheme requirements...</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-[#2E7D32]">
                    <CheckCircle className="h-5 w-5" />
                    <span className="font-medium">Eligibility confirmed</span>
                  </div>
                  {duplicateChecked && (
                    <div className="flex items-center gap-2 text-[#2E7D32]">
                      <CheckCircle className="h-5 w-5" />
                      <span className="font-medium">No duplicate applications found for this land record</span>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* Benefit Estimation */}
        {currentStep === 4 && (
          <>
            <Card className="bg-white shadow-sm border-[#E5E7EB] mb-6">
              <CardHeader>
                <CardTitle className="text-lg text-[#1F2933] flex items-center gap-2">
                  <IndianRupee className="h-5 w-5 text-[#2E7D32]" />
                  Estimated Benefit
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-4">
                  <p className="text-3xl font-bold text-[#2E7D32]">{scheme.benefit}</p>
                  <p className="text-[#4B5563] mt-2">
                    Paid in installments directly to your bank account.
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Verification Summary */}
            <Card className="bg-[#E8F5E9] shadow-sm border-[#2E7D32]/20 mb-6">
              <CardContent className="pt-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#2E7D32]">
                    <CheckCircle className="h-5 w-5" />
                    <span>Aadhaar details extracted</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#2E7D32]">
                    <CheckCircle className="h-5 w-5" />
                    <span>Land record verified</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#2E7D32]">
                    <CheckCircle className="h-5 w-5" />
                    <span>Income certificate validated</span>
                  </div>
                  <div className="flex items-center gap-2 text-[#2E7D32]">
                    <CheckCircle className="h-5 w-5" />
                    <span>Eligibility confirmed</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Submit Button */}
            <div className="text-center">
              <Button
                size="lg"
                className="bg-[#2E7D32] hover:bg-[#1B5E20] text-white px-12"
                onClick={handleSubmit}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="h-4 w-4 mr-2" />
                    Submit Application
                  </>
                )}
              </Button>
            </div>
          </>
        )}
      </div>
    </PageLayout>
  )
}
