import { HttpService } from '@nestjs/axios';
import { Injectable, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { AxiosError } from 'axios';
import { Request } from 'express';
import { catchError, lastValueFrom } from 'rxjs';
import { parseStringPromise, processors } from 'xml2js';
import { UserService } from "../user.service";
import { Role } from "@prisma/client";

@Injectable()
export class AuthService {
    constructor(
        private readonly config: ConfigService,
        private readonly httpService: HttpService,
        private readonly userService: UserService
    ) { }

    async signIn(
        req: Request,
        session: Record<string, any>,
        redirectUrl: string,
        ticket: string,
    ) {
        const casUser = session.cas_user;

        if (casUser) {
            return { url: redirectUrl || '/' };
        }

        const casUrl = this.config.get('CAS_URL');

        if (!ticket) {
            const currentUrl = encodeURIComponent(
                `${req.protocol}://${req.get('Host')}${req.originalUrl}`,
            );
            const redirect = `${casUrl}/login?service=${currentUrl}`;
            return { url: redirect };
        }

        try {
            const currentUrl = new URL(
                `${req.protocol}://${req.get('Host')}${req.originalUrl}`,
            );
            currentUrl.searchParams.delete('ticket');
            const casValidateUrl = `${casUrl}/serviceValidate`;
            const { data } = await lastValueFrom(
                this.httpService
                    .get<string>(casValidateUrl, {
                        params: { ticket, service: currentUrl.toString() },
                    })
                    .pipe(
                        catchError((error: AxiosError) => {
                            throw new ForbiddenException();
                        }),
                    ),
            );

            const xmlOptions = {
                trim: true,
                normalize: true,
                explicitArray: false,
                tagNameProcessors: [processors.normalize, processors.stripPrefix],
            };

            const parsedData = await parseStringPromise(data, xmlOptions);

            const success = parsedData.serviceresponse.authenticationsuccess;
            if (!success) {
                throw new ForbiddenException();
            }

            const { user, attributes } = success;

            session.cas_user = { user, attributes };
            const userBd = await this.userService.getUserByCasId(String(user));
            if (userBd == null) {
                await this.userService.createUser(
                    {
                        casId: user,
                        firstName: `${attributes.firstname}`,
                        lastName: `${attributes.name}`,
                        email: attributes.email,
                        role: getRoleFromAffiliation(attributes.affiliation),
                        dateBorn: attributes.dateBorn
                    }
                )
            }
            return { url: redirectUrl || '/' };
        } catch (error) {
            console.log(error);
            throw new ForbiddenException();
        }
    }

    signOut(session: Record<string, any>) {
        session.destroy();
        const casUrl = this.config.get('CAS_URL');
        const redirect = `${casUrl}/logout`;
        return { url: redirect };
    }
}

function getRoleFromAffiliation(affiliation: string): Role | null {
    switch (affiliation.toLowerCase()) {
        case 'admin':
            return Role.ADMIN;
        case 'teacher':
            return Role.TEACHER;
        case 'student':
            return Role.STUDENT;
        case 'staff':
            return Role.STAFF;
        default:
            return null;
    }
}